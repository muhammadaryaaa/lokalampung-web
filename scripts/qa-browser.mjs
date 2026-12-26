import { execSync, spawn } from "child_process";
import fs from "fs";

// Chrome dicari dari CHROME_PATH, lalu lokasi umum per platform
// (perilaku Windows lama tetap menjadi pilihan pertama di Windows).
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  ...(process.platform === "win32"
    ? [
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
      ]
    : process.platform === "darwin"
      ? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
      : [
          "/usr/bin/google-chrome",
          "/usr/bin/google-chrome-stable",
          "/usr/bin/chromium",
          "/usr/bin/chromium-browser",
          "/opt/meta-chromium/chrome",
        ]),
].filter(Boolean);
const CHROME_PATH = CHROME_CANDIDATES.find((c) => fs.existsSync(c));
if (!CHROME_PATH) {
  console.error(
    "Chrome tidak ditemukan. Atur CHROME_PATH ke berkas chrome/chromium Anda."
  );
  process.exit(1);
}
const APP_PORT = 3098;
const CDP_PORT = 9229;
const BASE_URL = `http://127.0.0.1:${APP_PORT}`;

async function waitReady(url, timeoutMs = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return r;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timeout waiting for ${url}`);
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener("open", res);
      this.ws.addEventListener("error", rej);
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    this.ws.close();
  }
}

async function main() {
  // Sama seperti qa-e2e: tanpa Supabase agar QA tidak menyentuh produksi.
  const qaEnv = { ...process.env, ADMIN_MODERATION_TOKEN: "qa-moderation-token" };
  // Dikosongkan (bukan dihapus) agar .env.local tidak mengisinya kembali.
  qaEnv.SUPABASE_URL = "";
  qaEnv.SUPABASE_SERVICE_ROLE_KEY = "";
  qaEnv.GEMINI_API_KEY = ""; // QA deterministik mode lokal, tanpa kuota API
  const server = spawn(
    process.platform === "win32" ? "npx.cmd" : "npx",
    ["next", "start", "-p", String(APP_PORT)],
    { stdio: "pipe", shell: true, env: qaEnv }
  );
  const chrome = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      `--remote-debugging-port=${CDP_PORT}`,
      "--user-data-dir=" + process.cwd() + "/.chrome-qa-tmp",
      "about:blank",
    ],
    { stdio: "pipe" }
  );

  try {
    await waitReady(`${BASE_URL}/api/health`);
    const targetsRes = await waitReady(`http://127.0.0.1:${CDP_PORT}/json/list`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    const cdp = new CDP(pageTarget.webSocketDebuggerUrl);

    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const pagesToCheck = [
      "/",
      "/sejarah",
      "/budaya",
      "/budaya/tari-sigeh-penguten",
      "/peta",
      "/belajar",
      "/bermain",
      "/galeri",
      "/tentang",
      "/kontribusi",
      "/admin/kontribusi",
      "/cari",
    ];

    const viewports = [
      { name: "desktop-1280", width: 1280, height: 800, mobile: false },
      { name: "tablet-768", width: 768, height: 1024, mobile: false },
      { name: "mobile-390", width: 390, height: 844, mobile: true },
      { name: "mobile-360", width: 360, height: 800, mobile: true },
    ];

    for (const route of pagesToCheck) {
      cdp.events = [];
      await cdp.send("Page.navigate", { url: `${BASE_URL}${route}` });
      await new Promise((r) => setTimeout(r, 1200));

      const exceptions = cdp.events.filter((e) => e.method === "Runtime.exceptionThrown");
      if (exceptions.length > 0) {
        throw new Error(`Runtime exception on ${route}: ${JSON.stringify(exceptions)}`);
      }

      // Force eager load on lazy images and await decode/load
      const imgCheck = await cdp.send("Runtime.evaluate", {
        expression: `(async () => {
          const imgs = Array.from(document.querySelectorAll('img')).filter(i => !i.classList.contains('leaflet-tile'));
          imgs.forEach(i => { if (i.loading === 'lazy') i.loading = 'eager'; });
          await Promise.all(imgs.map(i => i.complete ? Promise.resolve() : new Promise(res => {
            i.addEventListener('load', res, { once: true });
            i.addEventListener('error', res, { once: true });
            setTimeout(res, 3000);
          })));
          const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => ({
            src: i.getAttribute('src'),
            complete: i.complete,
            nw: i.naturalWidth
          }));
          return { total: imgs.length, broken };
        })()`,
        awaitPromise: true,
        returnByValue: true,
      });
      const { total, broken } = imgCheck.result.value;
      if (broken.length > 0) {
        throw new Error(`Broken images on ${route}: ${JSON.stringify(broken)}`);
      }

      // Check overflow on viewports
      for (const vp of viewports) {
        await cdp.send("Emulation.setDeviceMetricsOverride", {
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: 1,
          mobile: vp.mobile,
        });
        await new Promise((r) => setTimeout(r, 150));
        const ov = await cdp.send("Runtime.evaluate", {
          expression: `({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`,
          returnByValue: true,
        });
        const { sw, iw } = ov.result.value;
        if (sw > iw + 2) {
          throw new Error(`Horizontal overflow on ${route} at ${vp.name}: scrollWidth=${sw} > innerWidth=${iw}`);
        }
      }

      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 1280,
        height: 800,
        deviceScaleFactor: 1,
        mobile: false,
      });
      console.log(`CHROME QA PASS ${route} (imgs: ${total}, broken: 0, 4 viewports ok)`);
    }

    cdp.close();
    console.log("HEADLESS CHROME BROWSER QA PASSED.");
  } finally {
    try {
      if (process.platform === "win32" && server.pid)
        execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: "ignore" });
      else server.kill();
    } catch {}
    try {
      if (process.platform === "win32" && chrome.pid)
        execSync(`taskkill /pid ${chrome.pid} /T /F`, { stdio: "ignore" });
      else chrome.kill();
    } catch {}
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
