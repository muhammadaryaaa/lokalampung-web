import { execSync, spawn } from "child_process";
import fs from "fs";
import path from "path";

const PORT = 3099;
const BASE = `http://127.0.0.1:${PORT}`;

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return await res.json();
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error("Server did not start within timeout");
}

async function main() {
  // Server uji sengaja TANPA Supabase (fallback berkas lokal) dan dengan token
  // moderator khusus QA, agar pengujian tidak menulis ke database produksi.
  const qaEnv = { ...process.env, ADMIN_MODERATION_TOKEN: "qa-moderation-token" };
  // Dikosongkan (bukan dihapus) agar .env.local tidak mengisinya kembali.
  qaEnv.SUPABASE_URL = "";
  qaEnv.SUPABASE_SERVICE_ROLE_KEY = "";
  qaEnv.GEMINI_API_KEY = ""; // QA deterministik mode lokal, tanpa kuota API
  const server = spawn(
    process.platform === "win32" ? "npx.cmd" : "npx",
    ["next", "start", "-p", String(PORT)],
    { stdio: "pipe", shell: true, env: qaEnv }
  );

  try {
    const health = await waitForServer();
    console.log("HEALTH:", JSON.stringify(health));
    if (health.status !== "ok" || health.regions !== 15 || health.entries < 45) {
      throw new Error("Health check assertion failed");
    }

    const routes = [
      "/",
      "/sejarah",
      "/budaya",
      "/budaya/tari-sigeh-penguten",
      "/budaya/kain-tapis-lampung",
      "/budaya/seruit-dan-tradisi-nyeruit",
      "/peta",
      "/belajar",
      "/bermain",
      "/galeri",
      "/tentang",
      "/kontribusi",
      "/admin/kontribusi",
      "/cari",
      "/sitemap.xml",
      "/robots.txt",
      "/assets/siger.webp",
      "/assets/sigeh-penguten.webp",
      "/assets/kain-tapis.webp",
      "/assets/seruit.webp",
      "/assets/gajah-way-kambas.webp",
      "/assets/illustrations/lamban-pesagi.jpg",
      "/assets/illustrations/gamolan-pekhing.jpg",
      "/assets/illustrations/nuwo-sesat.jpg",
      "/assets/illustrations/gulai-taboh.jpg",
      "/assets/illustrations/sulam-maduaro.jpg",
      "/assets/illustrations/sulam-usus.jpg",
      "/assets/illustrations/tari-melinting.jpg",
      "/assets/illustrations/sekura-mask.svg",
      "/assets/illustrations/keris-terapang.svg",
      "/assets/aksara/induk/font/font-ka.webp",
      "/assets/aksara/anak-huruf/anak-ulan-i.webp",
      "/assets/aksara/foto-bagan/aksara-lampung-1.jpg",
      "/assets/photos/pugung-raharjo.webp",
      "/assets/photos/batu-brak.webp",
      "/assets/photos/masjid-tubaba.webp",
      "/assets/photos/nuwo-sesat.webp",
      "/assets/photos/sekura-lampung.webp",
      "/assets/illustrations/batu-brak.svg",
      "/assets/illustrations/masjid-tubaba.svg",
    ];

    for (const r of routes) {
      const res = await fetch(`${BASE}${r}`);
      if (!res.ok) {
        throw new Error(`Route ${r} returned ${res.status}`);
      }
      if (!r.startsWith("/assets") && r !== "/sitemap.xml" && r !== "/robots.txt") {
        const html = await res.text();
        if (!html.includes("LokaLampung")) {
          throw new Error(`Route ${r} missing LokaLampung brand`);
        }
      }
      console.log(`GET ${r} -> ${res.status} OK`);
    }

    // robots.txt harus memblokir /api/ dan /admin/; sitemap tidak memuat /admin/
    const robotsTxt = await (await fetch(`${BASE}/robots.txt`)).text();
    if (!robotsTxt.includes("/api/") || !robotsTxt.includes("/admin/")) {
      throw new Error("robots.txt belum memblokir /api/ dan /admin/");
    }
    const sitemapXml = await (await fetch(`${BASE}/sitemap.xml`)).text();
    if (sitemapXml.includes("/admin/")) {
      throw new Error("sitemap.xml tidak boleh memuat rute /admin/");
    }
    console.log("GET /robots.txt + /sitemap.xml (admin terblokir) -> OK");

    // Test POST /api/tanya-loka
    const tanyaRes = await fetch(`${BASE}/api/tanya-loka`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Apa makna Kain Tapis dan Nemui Nyimah?" }),
    });
    const tanyaJson = await tanyaRes.json();
    if (!tanyaRes.ok || !Array.isArray(tanyaJson.references) || tanyaJson.references.length === 0) {
      throw new Error("POST /api/tanya-loka failed or returned no references");
    }
    console.log(`POST /api/tanya-loka -> ${tanyaRes.status} (mode: ${tanyaJson.mode}, refs: ${tanyaJson.references.length})`);

    // Test POST /api/contributions invalid (400)
    const badContrib = await fetch(`${BASE}/api/contributions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cultureName: "A", consent: false }),
    });
    if (badContrib.status !== 400) {
      throw new Error(`Expected 400 for invalid contribution, got ${badContrib.status}`);
    }
    console.log("POST /api/contributions (invalid) -> 400 OK");

    // Test POST /api/contributions honeypot (400)
    const spamContrib = await fetch(`${BASE}/api/contributions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cultureName: "Spam Test",
        category: "Adat Istiadat",
        regionId: "bandar-lampung",
        description: "Deskripsi minimal dua puluh karakter untuk uji coba.",
        sourceReference: "https://lampungprov.go.id/",
        consent: true,
        website: "http://spam.example.com",
      }),
    });
    if (spamContrib.status !== 400) {
      throw new Error(`Expected 400 for honeypot spam, got ${spamContrib.status}`);
    }
    console.log("POST /api/contributions (honeypot) -> 400 OK");

    // Test POST /api/contributions valid (201) then clean up
    const contribFile = path.join(process.cwd(), "data", "contributions.json");
    const validContrib = await fetch(`${BASE}/api/contributions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        senderName: "QA Tester",
        cultureName: "Uji Kurasi Tari Lampung",
        category: "Tarian Tradisional",
        regionId: "lampung-timur",
        description: "Pengajuan uji otomatis untuk memastikan endpoint moderasi bekerja dengan baik.",
        sourceReference: "https://warisanbudaya.kemdikbud.go.id/",
        consent: true,
        website: "",
      }),
    });
    const validJson = await validContrib.json();
    if (validContrib.status !== 201 || validJson.status !== "pending_review") {
      throw new Error(`Expected 201 pending_review, got ${validContrib.status}`);
    }
    console.log(`POST /api/contributions (valid) -> 201 (${validJson.id})`);

    if (validJson.storage !== "local-file") {
      throw new Error(`QA harus memakai fallback local-file, dapat ${validJson.storage}`);
    }

    // Test GET /api/contributions tanpa token (401) dan token salah (401)
    const noToken = await fetch(`${BASE}/api/contributions`);
    if (noToken.status !== 401) {
      throw new Error(`Expected 401 without admin token, got ${noToken.status}`);
    }
    const wrongToken = await fetch(`${BASE}/api/contributions`, {
      headers: { "x-admin-token": "token-salah" },
    });
    if (wrongToken.status !== 401) {
      throw new Error(`Expected 401 with wrong admin token, got ${wrongToken.status}`);
    }
    console.log("GET /api/contributions (tanpa/salah token) -> 401 OK");

    // Test GET antrean pending dengan token benar: kiriman QA harus ada
    const queueRes = await fetch(`${BASE}/api/contributions?status=pending_review`, {
      headers: { "x-admin-token": "qa-moderation-token" },
    });
    const queueJson = await queueRes.json();
    if (
      queueRes.status !== 200 ||
      queueJson.storage !== "local-file" ||
      !queueJson.contributions.some((x) => x.id === validJson.id)
    ) {
      throw new Error("GET antrean moderasi tidak memuat kiriman QA");
    }
    console.log(`GET /api/contributions (pending) -> 200 (${queueJson.count} antrean)`);

    // Test PATCH status tidak valid (400), ID tidak ada (404), lalu approved (200)
    const badPatch = await fetch(`${BASE}/api/contributions`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": "qa-moderation-token" },
      body: JSON.stringify({ id: validJson.id, status: "pending_review" }),
    });
    if (badPatch.status !== 400) {
      throw new Error(`Expected 400 for invalid moderation status, got ${badPatch.status}`);
    }
    const missingPatch = await fetch(`${BASE}/api/contributions`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": "qa-moderation-token" },
      body: JSON.stringify({ id: "contrib_tidak_ada", status: "approved" }),
    });
    if (missingPatch.status !== 404) {
      throw new Error(`Expected 404 for unknown contribution id, got ${missingPatch.status}`);
    }
    const approvePatch = await fetch(`${BASE}/api/contributions`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": "qa-moderation-token" },
      body: JSON.stringify({ id: validJson.id, status: "approved" }),
    });
    const approveJson = await approvePatch.json();
    if (
      approvePatch.status !== 200 ||
      approveJson.contribution.status !== "approved" ||
      !approveJson.contribution.reviewedAt
    ) {
      throw new Error("PATCH approved gagal mengubah status kiriman QA");
    }
    console.log("PATCH /api/contributions (400/404/approved) -> OK");

    // Clean up QA entry from data/contributions.json
    if (fs.existsSync(contribFile)) {
      const arr = JSON.parse(fs.readFileSync(contribFile, "utf-8")).filter(
        (x) => x.id !== validJson.id
      );
      fs.writeFileSync(contribFile, JSON.stringify(arr, null, 2));
    }

    console.log("ALL E2E QA CHECKS PASSED.");
  } finally {
    if (process.platform === "win32" && server.pid) {
      try {
        execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: "ignore" });
      } catch {
        server.kill();
      }
    } else {
      server.kill();
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
