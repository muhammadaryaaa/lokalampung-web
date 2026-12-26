import * as THREE from "three";
import { createCharacter, type CharacterLook, type CharacterRig } from "./characters";
import { artifactModel, buildLambanPesagi, buildNuwoSesat, lanskap, payung, siger, tapis } from "./lampung";
import type { BubbleProjection } from "./SpeechBubbles";
import type { Poi } from "./World3D";

export type Input = { x: number; y: number; run: boolean; jump: boolean };
export type WorldMood = "pagi" | "senja" | "malam";
type Spot = { id: string; x: number; z: number; bubbleY: number; radius?: number; getObj?: () => THREE.Object3D };

export interface WorldCallbacks {
  onNear: (id: string | null) => void;
  paused: () => boolean;
  onBubbles?: (items: BubbleProjection[]) => void;
}

export interface WorldHandle {
  goTo(id: string): void;
  focusOn(id: string | null): void;
  setMood(mood: WorldMood): void;
  dispose(): void;
}

const MOODS: Record<
  WorldMood,
  {
    bg: string;
    fog: string;
    hemiSky: string;
    hemiGround: string;
    hemiInt: number;
    sunColor: string;
    sunInt: number;
    sunPos: [number, number, number];
    lanternGlow: number;
  }
> = {
  pagi: {
    bg: "#f2c79a",
    fog: "#f2c79a",
    hemiSky: "#fff6e0",
    hemiGround: "#3d5a35",
    hemiInt: 1.65,
    sunColor: "#ffe4b5",
    sunInt: 1.9,
    sunPos: [22, 36, 18],
    lanternGlow: 0.25,
  },
  senja: {
    bg: "#d97a54",
    fog: "#c96d51",
    hemiSky: "#ffcaa3",
    hemiGround: "#3d2224",
    hemiInt: 1.15,
    sunColor: "#ff9d5c",
    sunInt: 1.5,
    sunPos: [-32, 16, 12],
    lanternGlow: 1.4,
  },
  malam: {
    bg: "#16192c",
    fog: "#16192c",
    hemiSky: "#5f70a8",
    hemiGround: "#1c1317",
    hemiInt: 0.65,
    sunColor: "#9fb5f0",
    sunInt: 0.65,
    sunPos: [-16, 30, -24],
    lanternGlow: 2.8,
  },
};

export function createWorld(
  host: HTMLElement,
  map: HTMLCanvasElement,
  pois: Poi[],
  input: Input,
  callbacks: WorldCallbacks
): WorldHandle {
  const { onNear, paused, onBubbles } = callbacks;
  const mobile = matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 2));
  renderer.shadowMap.enabled = !mobile;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const initialMood = MOODS.pagi;
  scene.background = new THREE.Color(initialMood.bg);
  scene.fog = new THREE.Fog(initialMood.fog, 62, 240);
  const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 420);

  const hemi = new THREE.HemisphereLight(initialMood.hemiSky, initialMood.hemiGround, initialMood.hemiInt);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(initialMood.sunColor, initialMood.sunInt);
  sun.position.set(...initialMood.sunPos);
  sun.castShadow = !mobile;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48 });
  scene.add(sun);

  const lanternMats: THREE.MeshStandardMaterial[] = [];
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (c: string, rough = 0.85, metal = 0.05) => {
    const key = `${c}|${rough}|${metal}`;
    return mats.get(key) ?? mats.set(key, new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal })).get(key)!;
  };
  const mesh = (g: THREE.BufferGeometry, c: string, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
    const m = new THREE.Mesh(g, mat(c));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, p?: THREE.Object3D) =>
    mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, p);
  const cyl = (a: number, b: number, h: number, c: string, x: number, y: number, z: number, p?: THREE.Object3D, n = 16) =>
    mesh(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z, p);

  const tapisMat = tapis(1);
  const tapisLong = tapis(2.2);
  const tapisRing = tapis(6);
  const solids: { x: number; z: number; r: number }[] = [];
  const blockers: THREE.Object3D[] = [];
  const spots: Spot[] = [];
  const characters: CharacterRig[] = [];

  // Pulau utama & alun-alun batu modern
  cyl(52, 52, 1, "#4a7a42", 0, -0.5, 0, scene, 64);
  cyl(13, 13.4, 0.06, "#d4c3a3", 0, 0.03, 0, scene, 48);

  // Monumen Siger Tengah (stilasi modern bertingkat)
  cyl(5.2, 5.8, 0.45, "#2b0c10", 0, 0.22, 0, scene, 24);
  cyl(4.2, 4.7, 1.05, "#5a161d", 0, 0.92, 0, scene, 24);
  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(4.25, 0.1, 8, 32), mat("#e3bc45", 0.3, 0.65));
  trimRing.rotation.x = Math.PI / 2;
  trimRing.position.y = 1.44;
  scene.add(trimRing);

  const crown = siger();
  crown.position.y = 2.25;
  crown.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      blockers.push(o);
    }
  });
  scene.add(crown);
  solids.push({ x: 0, z: 0, r: 5.2 });

  const ring = new THREE.Mesh(new THREE.RingGeometry(10.2, 12.1, 64).rotateX(-Math.PI / 2), tapisRing);
  const uv = ring.geometry.attributes.uv;
  const pos = ring.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (Math.atan2(pos.getZ(i), pos.getX(i)) / (Math.PI * 2)) * 24, (Math.hypot(pos.getX(i), pos.getZ(i)) - 10.2) / 1.9);
  }
  ring.position.y = 0.07;
  scene.add(ring);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39;
    const u = payung();
    u.position.set(Math.sin(a) * 16.5, 0, Math.cos(a) * 16.5);
    scene.add(u);
    solids.push({ x: u.position.x, z: u.position.z, r: 0.32 });
  }

  // Lingkar 15 Gerbang Wilayah (arsitektur modern-Lampung)
  const portals = pois.filter((p) => p.kind === "portal");
  portals.forEach((p, i) => {
    const a = (i / portals.length) * Math.PI * 2;
    const x = Math.sin(a) * 34;
    const z = Math.cos(a) * 34;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.lookAt(0, 0, 0);
    scene.add(g);

    for (const s of [-1, 1]) {
      box(0.95, 0.45, 0.95, "#2b0c10", s * 1.85, 0.22, 0, g);
      cyl(0.32, 0.42, 4.1, "#5a161d", s * 1.85, 2.3, 0, g);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.05, 6, 14), mat("#e3bc45", 0.3, 0.65));
      collar.rotation.x = Math.PI / 2;
      collar.position.set(s * 1.85, 3.85, 0);
      g.add(collar);
      // Warm gate lantern
      const lm = new THREE.MeshStandardMaterial({ color: "#ffe7a3", emissive: "#ffae36", emissiveIntensity: 0.45, roughness: 0.3 });
      lanternMats.push(lm);
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), lm);
      l.position.set(s * 1.85, 3.1, 0.42);
      g.add(l);
      solids.push({ x: x + Math.cos(a) * s * 1.85, z: z - Math.sin(a) * s * 1.85, r: 0.5 });
    }

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.88, 0.78), tapisLong);
    lintel.position.y = 4.45;
    lintel.castShadow = true;
    const topBar = box(5.4, 0.16, 0.95, "#2b0c10", 0, 4.95, 0, g);
    topBar.castShadow = true;
    const top = siger();
    top.scale.setScalar(0.42);
    top.position.set(0, 6.05, -0.04);
    g.add(lintel, top);

    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 96;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#2b0c10";
    c.fillRect(0, 0, 512, 96);
    c.strokeStyle = "#d4af37";
    c.lineWidth = 6;
    c.strokeRect(4, 4, 504, 88);
    c.fillStyle = "#f7f4ec";
    c.font = "700 32px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(p.name, 256, 50, 470);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 0.82),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide })
    );
    sign.position.set(0, 5.42, 0.48);
    g.add(sign);
    spots.push({ id: p.id, x, z, bubbleY: 7.4, radius: 4.3 });
  });

  // Museum Terbuka: 5 Koleksi Budaya dengan Model 3D Asli (bukan octahedron!)
  const museumGems: THREE.Object3D[] = [];
  pois
    .filter((p) => p.kind === "artefak")
    .forEach((p, i) => {
      const x = -10.8 + i * 5.4;
      const z = -19.2;
      cyl(1.02, 1.15, 0.25, "#2b0c10", x, 0.125, z);
      cyl(0.84, 0.96, 1.05, "#f7f4ec", x, 0.72, z);
      const goldBand = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.045, 6, 20), mat("#e3bc45", 0.3, 0.65));
      goldBand.rotation.x = Math.PI / 2;
      goldBand.position.set(x, 1.24, z);
      scene.add(goldBand);

      const art = artifactModel(p.id, tapisMat);
      art.position.set(x, 1.28, z);
      scene.add(art);
      museumGems.push(art);

      solids.push({ x, z, r: 1.15 });
      spots.push({ id: p.id, x, z, bubbleY: 3.35, radius: 3.1 });
    });

  // Dua Rumah Adat Besar (Visualisasi Interpretatif)
  const nuwo = buildNuwoSesat(tapisLong, lanternMats);
  nuwo.g.position.set(-22, 0, -8);
  nuwo.g.lookAt(0, 0, 0);
  scene.add(nuwo.g);
  blockers.push(nuwo.blocker);
  solids.push({ x: -22, z: -8, r: nuwo.radius });
  spots.push({ id: "rumah-nuwo-sesat", x: -22, z: -8, bubbleY: 5.5, radius: nuwo.radius + 2.8 });

  const lamban = buildLambanPesagi(tapisLong, lanternMats);
  lamban.g.position.set(22, 0, -8);
  lamban.g.lookAt(0, 0, 0);
  scene.add(lamban.g);
  blockers.push(lamban.blocker);
  solids.push({ x: 22, z: -8, r: lamban.radius });
  spots.push({ id: "rumah-lamban-pesagi", x: 22, z: -8, bubbleY: 5.5, radius: lamban.radius + 2.8 });

  // Jalur Sejarah Selatan: 6 Tugu Lebih Kaya & Modern
  pois
    .filter((p) => p.kind === "sejarah")
    .forEach((p, i) => {
      const a = (i - 2.5) * 0.44;
      const g = new THREE.Group();
      g.position.set(Math.sin(a) * 23.5, 0, Math.cos(a) * 23.5);
      g.lookAt(0, 0, 0);
      scene.add(g);

      // Tiered stone & maroon pedestal
      cyl(1.85, 2.05, 0.25, "#2b0c10", 0, 0.125, 0, g, 16);
      cyl(1.5, 1.7, 0.36, "#5a161d", 0, 0.42, 0, g, 16);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.04, 6, 20), mat("#e3bc45", 0.32, 0.6));
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.6;
      g.add(trim);

      if (i === 0) {
        // Megalitik Batu Brak
        for (const x of [-0.68, 0, 0.68]) cyl(0.2, 0.32, 2.15 - Math.abs(x), "#7a766d", x, 1.48, 0, g, 6);
        box(1.4, 0.28, 0.85, "#6b675f", 0, 0.9, 0.3, g);
      } else if (i === 1) {
        // Maritim Tulang Bawang & Sriwijaya (perahu layar)
        box(2.6, 0.45, 0.85, "#5c3820", 0, 0.95, 0, g);
        cyl(0.08, 0.1, 2.3, "#3b2314", 0, 2.15, 0, g);
        mesh(new THREE.ConeGeometry(0.95, 1.65, 3), "#f7f4ec", 0.42, 2.35, 0, g);
      } else if (i === 2) {
        // Prasasti Hujung Langit (stele berbingkai)
        box(1.38, 2.35, 0.48, "#6f6b63", 0, 1.72, 0, g);
        box(1.52, 0.18, 0.6, "#d4af37", 0, 2.94, 0, g);
      } else if (i === 3) {
        // Piagam Dalung tembaga Banten
        box(1.95, 1.25, 0.16, "#b87333", 0, 1.55, 0, g);
        box(2.1, 0.12, 0.22, "#d4af37", 0, 2.2, 0, g);
        box(2.1, 0.12, 0.22, "#d4af37", 0, 0.9, 0, g);
      } else if (i === 4) {
        // Kolonisasi 1905 (paviliun kayu)
        box(1.85, 1.15, 1.35, "#8a5a33", 0, 1.18, 0, g);
        const roof = mesh(new THREE.ConeGeometry(1.6, 1.0, 4), "#3b2a22", 0, 2.25, 0, g);
        roof.rotation.y = Math.PI / 4;
      } else {
        // Lahirnya Provinsi Lampung 1964 (payung adat & siger mini)
        g.add(payung());
        const s = siger();
        s.scale.setScalar(0.18);
        s.position.set(0, 1.15, 0.65);
        g.add(s);
      }

      // Warm marker lantern beside each monument
      const lm = new THREE.MeshStandardMaterial({ color: "#ffe7a3", emissive: "#ffae36", emissiveIntensity: 0.45, roughness: 0.3 });
      lanternMats.push(lm);
      const lb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), lm);
      lb.position.set(1.25, 0.9, 0.85);
      g.add(lb);

      solids.push({ x: g.position.x, z: g.position.z, r: 1.9 });
      spots.push({ id: p.id, x: g.position.x, z: g.position.z, bubbleY: 3.85, radius: 3.6 });
    });

  // Lingkungan hidup: jalan batu, lampu taman, bangku, semak, perahu, burung, partikel emas
  solids.push(...lanskap(scene, lanternMats));

  // === KARAKTER BERWAJAH JELAS: Player + Pemandu + 9 Warga Open World ===
  const spawnChar = (look: CharacterLook, x: number, z: number) => {
    const rig = createCharacter(look, tapisMat);
    rig.g.position.set(x, 0, z);
    scene.add(rig.g);
    characters.push(rig);
    return rig;
  };

  // Player (busana modern-Lampung: biru laut + selempang tapis + peci bergaris emas)
  const hero = spawnChar(
    {
      skin: "#d19b72",
      shirt: "#1f5f7a",
      bottom: "#2b0c10",
      accent: "#d4af37",
      hair: "#1d1512",
      headgear: "peci",
      sash: true,
    },
    0,
    11.2
  );

  // Pemandu Utama: Raka (marun + siger/peci emas + gulungan catatan)
  const guide = spawnChar(
    {
      skin: "#c99269",
      shirt: "#5a161d",
      bottom: "#2b0c10",
      accent: "#e3bc45",
      hair: "#1a1310",
      headgear: "peci",
      sash: true,
      prop: "scroll",
    },
    4.6,
    7.6
  );
  solids.push({ x: 4.6, z: 7.6, r: 0.55 });
  spots.push({ id: "pemandu", x: 4.6, z: 7.6, bubbleY: 2.95, radius: 3.2 });

  // 3 Warga Berkeliling Lingkar Plaza (berjalan hidup & berhenti saat didekati)
  const walkersMeta: { id: string; look: CharacterLook; angle: number; radius: number; speed: number }[] = [
    {
      id: "warga-pepadun",
      look: { skin: "#d6a47c", shirt: "#8e2a2f", bottom: "#2b0c10", accent: "#e3bc45", hair: "#1a1210", headgear: "sanggul", sash: true, isFemale: true },
      angle: 0.5,
      radius: 14.8,
      speed: 0.1,
    },
    {
      id: "warga-saibatin",
      look: { skin: "#c08860", shirt: "#2f6b3a", bottom: "#2a2f38", accent: "#d4af37", hair: "#1b1411", headgear: "ikat", sash: true },
      angle: 2.6,
      radius: 15.2,
      speed: 0.085,
    },
    {
      id: "warga-bahasa",
      look: { skin: "#dca882", shirt: "#5f4b8b", bottom: "#2b0c10", accent: "#f2c230", hair: "#19120e", headgear: "hijab", sash: true, isFemale: true, prop: "scroll" },
      angle: 4.7,
      radius: 14.5,
      speed: 0.095,
    },
  ];
  const walkers = walkersMeta.map((m) => {
    const rig = spawnChar(m.look, Math.sin(m.angle) * m.radius, Math.cos(m.angle) * m.radius);
    spots.push({ id: m.id, x: rig.g.position.x, z: rig.g.position.z, bubbleY: 2.95, radius: 2.5, getObj: () => rig.g });
    return { ...rig, ...m };
  });

  // 6 Warga Stasioner/Beraktivitas di Area Budaya (agar dunia penuh kehidupan)
  const staticNpcs: { id: string; x: number; z: number; ry: number; look: CharacterLook }[] = [
    {
      id: "warga-tapis",
      x: -10.8,
      z: -16.2,
      ry: 0.1,
      look: { skin: "#dca984", shirt: "#b84a39", bottom: "#2b0c10", accent: "#d4af37", hair: "#1c1310", headgear: "siger", sash: true, isFemale: true },
    },
    {
      id: "warga-musik",
      x: 2.4,
      z: -16.2,
      ry: -0.25,
      look: { skin: "#c58f67", shirt: "#355f50", bottom: "#2b2b2b", accent: "#e3bc45", hair: "#1a1411", headgear: "ikat", sash: true },
    },
    {
      id: "warga-sejarah",
      x: -3.8,
      z: 19.2,
      ry: 0.3,
      look: { skin: "#b8825b", shirt: "#4f3b2e", bottom: "#241914", accent: "#d4af37", hair: "#3d3632", headgear: "peci", sash: true, prop: "lantern" },
    },
    {
      id: "warga-pesisir",
      x: 15.8,
      z: -5.4,
      ry: -1.1,
      look: { skin: "#d49d76", shirt: "#1f5f7a", bottom: "#2b0c10", accent: "#f2c230", hair: "#1b1410", headgear: "hijab", sash: true, isFemale: true },
    },
    {
      id: "warga-muda",
      x: 7.4,
      z: 7.8,
      ry: -0.9,
      look: { skin: "#d8a47c", shirt: "#a36c14", bottom: "#2c3440", accent: "#e3bc45", hair: "#17110e", headgear: "none", sash: false },
    },
    {
      id: "warga-adat",
      x: -16.0,
      z: -5.2,
      ry: 1.0,
      look: { skin: "#cc9670", shirt: "#5a161d", bottom: "#2b0c10", accent: "#e3bc45", hair: "#4a4340", headgear: "sanggul", sash: true, isFemale: true },
    },
  ];
  const staticRigs = staticNpcs.map((n) => {
    const rig = spawnChar(n.look, n.x, n.z);
    rig.g.rotation.y = n.ry;
    solids.push({ x: n.x, z: n.z, r: 0.52 });
    spots.push({ id: n.id, x: n.x, z: n.z, bubbleY: 2.95, radius: 2.6 });
    return { ...rig, ...n };
  });

  // === KONTROL GERAK & KAMERA ===
  const keys = new Set<string>();
  let vx = 0,
    vz = 0,
    yaw = 0,
    pitch = 0.32,
    dist = 8.6,
    vy = 0,
    t = 0,
    last = performance.now(),
    near: string | null = null,
    drag: { id: number; x: number; y: number } | null = null;
  let focusId: string | null = null;

  const kd = (e: KeyboardEvent) => {
    if (paused()) return;
    if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
    keys.add(e.code);
  };
  const ku = (e: KeyboardEvent) => keys.delete(e.code);
  const blur = () => keys.clear();
  addEventListener("keydown", kd);
  addEventListener("keyup", ku);
  addEventListener("blur", blur);

  const el = renderer.domElement;
  el.style.touchAction = "none";
  el.onpointerdown = (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    el.setPointerCapture(e.pointerId);
  };
  el.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    yaw -= (e.clientX - drag.x) * 0.005;
    pitch = THREE.MathUtils.clamp(pitch + (e.clientY - drag.y) * 0.004, 0.08, 1.05);
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  el.onpointerup = el.onpointercancel = () => {
    drag = null;
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    dist = THREE.MathUtils.clamp(dist + e.deltaY * 0.01, 4.8, 16);
  };
  el.addEventListener("wheel", onWheel, { passive: false });

  const resize = () => {
    renderer.setSize(host.clientWidth, host.clientHeight);
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener("resize", resize);
  resize();

  const follow = new THREE.Vector3(0, 1.8, 11.2);
  const ray = new THREE.Raycaster();
  const mm = map.getContext("2d")!;
  const has = (...k: string[]) => (k.some((c) => keys.has(c)) ? 1 : 0);
  const projVec = new THREE.Vector3();
  const focusCamGoal = new THREE.Vector3();
  const focusLookGoal = new THREE.Vector3();
  const spotCoords = (s: Spot) => {
    if (s.getObj) {
      const o = s.getObj();
      return { x: o.position.x, z: o.position.z };
    }
    return { x: s.x, z: s.z };
  };

  renderer.setAnimationLoop((now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const stop = paused();
    if (stop) keys.clear();

    let ix = has("KeyD", "ArrowRight") - has("KeyA", "ArrowLeft") + input.x;
    let iy = has("KeyW", "ArrowUp") - has("KeyS", "ArrowDown") + input.y;
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    const want = !stop && len > 0.1;
    const speed = input.run || has("ShiftLeft", "ShiftRight") ? 10 : 5.2;
    const p = hero.g.position;
    const tx = want ? (-Math.sin(yaw) * iy + Math.cos(yaw) * ix) * speed : 0;
    const tz = want ? (-Math.cos(yaw) * iy - Math.sin(yaw) * ix) * speed : 0;
    const ease = 1 - Math.exp(-dt * (want ? 9 : 12));
    vx += (tx - vx) * ease;
    vz += (tz - vz) * ease;
    p.x += vx * dt;
    p.z += vz * dt;
    const pace = Math.hypot(vx, vz);

    if (want) {
      const face = iy < -0.5 ? Math.atan2(-tx, -tz) : Math.atan2(tx, tz);
      const diff = Math.atan2(Math.sin(face - hero.g.rotation.y), Math.cos(face - hero.g.rotation.y));
      hero.g.rotation.y += diff * (1 - Math.exp(-dt * 12));
    }
    t += dt * pace * 1.9;
    for (const s of solids) {
      const dx = p.x - s.x;
      const dz = p.z - s.z;
      const d = Math.hypot(dx, dz);
      const min = s.r + 0.42;
      if (d < min && d > 0) {
        p.x = s.x + (dx / d) * min;
        p.z = s.z + (dz / d) * min;
      }
    }
    const edge = Math.hypot(p.x, p.z);
    if (edge > 50) {
      p.x *= 50 / edge;
      p.z *= 50 / edge;
    }
    if (!stop && (keys.has("Space") || input.jump) && p.y === 0) vy = 7.2;
    input.jump = false;
    vy -= 20 * dt;
    p.y = Math.max(0, p.y + vy * dt);
    if (p.y === 0) vy = 0;

    // Animasi Player (napas lembut saat idle, ayunan lengan/kaki halus saat jalan)
    const amp = Math.min(pace / 7.5, 0.92);
    const swing = Math.sin(t) * amp;
    const air = p.y > 0.05;
    hero.limbs.forEach((l, i) => {
      const goal = air ? (i < 2 ? -0.45 : -2.1) : (i === 0 || i === 3 ? 1 : -1) * swing;
      l.rotation.x += (goal - l.rotation.x) * (1 - Math.exp(-dt * 18));
    });
    hero.body.position.y = Math.abs(Math.sin(t)) * amp * 0.075 + Math.sin(now / 650) * 0.012;
    hero.body.rotation.x += (pace * 0.016 - hero.body.rotation.x) * ease;

    // Animasi 3 Warga Berkeliling
    for (const f of walkers) {
      const close = focusId === f.id || Math.hypot(p.x - f.g.position.x, p.z - f.g.position.z) < 2.9;
      if (!close) f.angle += dt * f.speed;
      f.g.position.set(Math.sin(f.angle) * f.radius, 0, Math.cos(f.angle) * f.radius);
      f.g.rotation.y = close ? Math.atan2(p.x - f.g.position.x, p.z - f.g.position.z) : f.angle + Math.PI / 2;
      const step = close ? 0 : Math.sin(now / 190 + f.angle * 8) * 0.44;
      f.limbs.forEach((l, i) => (l.rotation.x = (i === 0 || i === 3 ? 1 : -1) * step));
      f.body.position.y = Math.sin(now / 650 + f.angle) * 0.012;
    }

    // Animasi 6 Warga Stasioner (menoleh ramah saat pemain mendekat)
    for (const n of staticRigs) {
      const d = Math.hypot(p.x - n.x, p.z - n.z);
      const targetRy = d < 6 ? Math.atan2(p.x - n.x, p.z - n.z) : n.ry;
      const diff = Math.atan2(Math.sin(targetRy - n.g.rotation.y), Math.cos(targetRy - n.g.rotation.y));
      n.g.rotation.y += diff * (1 - Math.exp(-dt * 4));
      n.body.position.y = Math.sin(now / 700 + n.x) * 0.014;
      if (d < 4.5) n.limbs[3].rotation.z = 0.25 + Math.sin(now / 360 + n.z) * 0.14;
      else n.limbs[3].rotation.z *= 0.92;
    }

    // Pemandu Raka melambai menyambut
    guide.g.rotation.y = Math.atan2(p.x - 4.6, p.z - 7.6);
    guide.body.position.y = Math.sin(now / 680) * 0.014;
    guide.limbs[3].rotation.z = 0.35 + Math.sin(now / 380) * 0.2;

    // Putar artefak museum secara lembut
    museumGems.forEach((art, i) => {
      art.rotation.y += dt * 0.35;
      art.position.y = 1.28 + Math.sin(now / 900 + i) * 0.04;
    });

    scene.userData.tick?.(now / 1000);

    // Kamera fokus saat dialog vs kamera third person
    const focusSpot = focusId ? spots.find((s) => s.id === focusId) : undefined;
    if (focusSpot) {
      const sc = spotCoords(focusSpot);
      const dx = p.x - sc.x;
      const dz = p.z - sc.z;
      const lenF = Math.hypot(dx, dz) || 1;
      const nx = dx / lenF;
      const nz = dz / lenF;
      const isHouse = focusSpot.id.startsWith("rumah-");
      const targetY = isHouse ? 3.2 : 1.75;
      const camDist = isHouse ? 13.5 : focusSpot.radius && focusSpot.radius > 3.8 ? 8.2 : 4.2;
      focusCamGoal.set(sc.x + nx * camDist + nz * 0.85, targetY + 0.9, sc.z + nz * camDist - nx * 0.85);
      focusLookGoal.set(sc.x, Math.max(0.95, targetY - 0.35), sc.z);
      const camEase = 1 - Math.exp(-dt * 6);
      camera.position.lerp(focusCamGoal, camEase);
      follow.lerp(focusLookGoal, camEase);
      camera.fov += (46 - camera.fov) * (1 - Math.exp(-dt * 5));
      camera.updateProjectionMatrix();
      camera.lookAt(follow);
    } else {
      const target = follow.lerp(new THREE.Vector3(p.x, p.y * 0.6 + 1.75, p.z), 1 - Math.exp(-dt * 8));
      camera.fov += ((pace > 7 ? 61 : 54) - camera.fov) * (1 - Math.exp(-dt * 4));
      camera.updateProjectionMatrix();
      const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
      ray.set(target, dir);
      ray.far = dist;
      const hit = ray.intersectObjects(blockers, false)[0];
      camera.position.copy(target).addScaledVector(dir, hit ? Math.max(hit.distance - 0.4, 1) : dist);
      camera.lookAt(target);
    }

    // Sembunyikan payung penghalang kamera
    const sight = new THREE.Line3(camera.position.clone().setY(0), follow.clone().setY(0));
    const tmp = new THREE.Vector3();
    for (const o of scene.children) {
      if (o.name === "payung") o.visible = sight.closestPointToPoint(o.position, true, tmp).distanceTo(o.position) > 1.5;
    }

    // Deteksi interaksi terdekat
    let closestId: string | null = null;
    let closestD = Infinity;
    for (const s of spots) {
      const sc = spotCoords(s);
      const d = Math.hypot(p.x - sc.x, p.z - sc.z);
      const threshold = s.radius ?? 3;
      if (d < threshold && d < closestD) {
        closestD = d;
        closestId = s.id;
      }
    }
    if (closestId !== near) onNear((near = closestId));

    // Proyeksi speech bubble 3D -> 2D (bebas tumpang tindih & bebas tabrak HUD)
    if (onBubbles) {
      const w = host.clientWidth;
      const h = host.clientHeight;
      const maxDist = mobile ? 20 : 25;
      const maxVisible = mobile ? 4 : 6;
      const padX = mobile ? 104 : 122;
      const minTop = mobile ? 128 : 118;
      const maxBottom = mobile ? h - 180 : h - 125;
      const candidates: BubbleProjection[] = [];
      for (const s of spots) {
        const sc = spotCoords(s);
        const d = Math.hypot(p.x - sc.x, p.z - sc.z);
        if (d > maxDist) continue;
        projVec.set(sc.x, s.bubbleY, sc.z).project(camera);
        if (projVec.z > 1 || projVec.z < -1) continue;
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        if (d > (s.radius ?? 3) + 2 && (sx < -80 || sx > w + 80 || sy < -80 || sy > h + 80)) continue;
        const clampedX = Math.max(padX, Math.min(w - padX, sx));
        let clampedY = Math.max(minTop, Math.min(maxBottom, sy));
        if (clampedX < (mobile ? 180 : 230) && clampedY < (mobile ? 164 : 158)) clampedY = mobile ? 164 : 158;
        if (clampedX > w - (mobile ? 145 : 190) && clampedY < (mobile ? 155 : 172)) clampedY = mobile ? 155 : 172;
        candidates.push({
          id: s.id,
          x: clampedX,
          y: clampedY,
          visible: true,
          dist: d,
          showGreeting: d < (s.radius ?? 3) + 4.5,
        });
      }
      candidates.sort((a, b) => a.dist - b.dist);
      const kept = candidates.slice(0, maxVisible);
      const boxW = mobile ? 172 : 208;
      const boxH = mobile ? 56 : 62;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < kept.length; i++) {
          for (let j = i + 1; j < kept.length; j++) {
            const a = kept[i];
            const b = kept[j];
            if (Math.abs(a.x - b.x) < boxW && Math.abs(a.y - b.y) < boxH) {
              const push = boxH - Math.abs(a.y - b.y) + 6;
              if (b.y >= a.y) {
                if (b.y + push <= maxBottom) b.y += push;
                else a.y = Math.max(minTop, a.y - push);
              } else {
                if (a.y + push <= maxBottom) a.y += push;
                else b.y = Math.max(minTop, b.y - push);
              }
            }
          }
        }
      }
      onBubbles(kept);
    }

    // Minimap
    mm.clearRect(0, 0, 120, 120);
    for (const s of spots) {
      const sc = spotCoords(s);
      mm.fillStyle =
        s.id === "pemandu"
          ? "#4ade80"
          : s.id.startsWith("warga-")
            ? "#fbbf24"
            : s.id.startsWith("rumah-")
              ? "#e0795a"
              : pois.find((q) => q.id === s.id)?.kind === "portal"
                ? "#d4af37"
                : "#f7f4ec";
      mm.fillRect(58 + sc.x * 1.15, 58 + sc.z * 1.15, 4, 4);
    }
    mm.fillStyle = "#38bdf8";
    mm.beginPath();
    mm.arc(60 + p.x * 1.15, 60 + p.z * 1.15, 4, 0, 7);
    mm.fill();

    renderer.render(scene, camera);
  });

  return {
    setMood(mood: WorldMood) {
      const m = MOODS[mood];
      (scene.background as THREE.Color).set(m.bg);
      (scene.fog as THREE.Fog).color.set(m.fog);
      hemi.color.set(m.hemiSky);
      hemi.groundColor.set(m.hemiGround);
      hemi.intensity = m.hemiInt;
      sun.color.set(m.sunColor);
      sun.intensity = m.sunInt;
      sun.position.set(...m.sunPos);
      lanternMats.forEach((lm) => (lm.emissiveIntensity = m.lanternGlow));
    },
    focusOn(id: string | null) {
      focusId = id;
      if (id) keys.clear();
    },
    goTo(id: string) {
      const s = spots.find((q) => q.id === id);
      if (!s) return;
      const sc = spotCoords(s);
      const len = Math.hypot(sc.x, sc.z) || 1;
      const standOff = s.radius ? Math.max(2.5, s.radius - 0.7) : 2.5;
      const k = 1 - standOff / len;
      hero.g.position.set(sc.x * k, 0, sc.z * k);
      yaw = Math.atan2(-sc.x, -sc.z);
      vx = vz = 0;
      follow.set(sc.x * k, 1.75, sc.z * k);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      removeEventListener("keydown", kd);
      removeEventListener("keyup", ku);
      removeEventListener("blur", blur);
      removeEventListener("resize", resize);
      el.removeEventListener("wheel", onWheel);
      characters.forEach((c) => c.dispose());
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.MeshBasicMaterial;
          m.map?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
      el.remove();
    },
  };
}
