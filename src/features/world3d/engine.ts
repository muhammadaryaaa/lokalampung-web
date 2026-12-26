import * as THREE from "three";
import type { Poi } from "./World3D";

export type Input = { x: number; y: number; run: boolean; jump: boolean };
type Spot = { id: string; x: number; z: number };

export function createWorld(host: HTMLElement, map: HTMLCanvasElement, pois: Poi[], input: Input, onNear: (id: string | null) => void, paused: () => boolean) {
  const mobile = matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !mobile });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 2));
  renderer.shadowMap.enabled = !mobile;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#a9cfe0");
  scene.fog = new THREE.Fog("#a9cfe0", 45, 110);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight("#fff6e0", "#3d5a35", 1.6));
  const sun = new THREE.DirectionalLight("#ffe2b0", 1.8);
  sun.position.set(20, 35, 15);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45 });
  scene.add(sun);

  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (c: string) => mats.get(c) ?? mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })).get(c)!;
  const mesh = (g: THREE.BufferGeometry, c: string, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
    const m = new THREE.Mesh(g, mat(c));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, p?: THREE.Object3D) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, p);
  const cyl = (a: number, b: number, h: number, c: string, x: number, y: number, z: number, p?: THREE.Object3D, n = 12) => mesh(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z, p);

  const solids: { x: number; z: number; r: number }[] = [];
  const blockers: THREE.Object3D[] = [];
  const spots: Spot[] = [];

  cyl(52, 52, 1, "#4f7a43", 0, -0.5, 0, scene, 64);
  cyl(12, 12, 0.04, "#c7ad82", 0, 0.02, 0, scene, 48);

  // Landmark Siger (stilasi interpretatif)
  cyl(3, 3.4, 1, "#5a161d", 0, 0.5, 0);
  for (let i = -4; i <= 4; i++) {
    const h = 3.2 - Math.abs(i) * 0.4;
    const tip = mesh(new THREE.ConeGeometry(0.3, h, 4), "#d4af37", i * 0.6, 2 + h / 2 + Math.abs(i) * 0.12, 0);
    blockers.push(tip);
  }
  box(5.4, 1, 0.5, "#d4af37", 0, 1.5, 0);
  solids.push({ x: 0, z: 0, r: 3.5 });

  // Rumah panggung (representasi, bukan rekonstruksi)
  const house = (x: number, z: number, w: number, d: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.lookAt(0, 0, 0);
    scene.add(g);
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) cyl(0.2, 0.25, 1.6, "#4a2f1d", (sx * w) / 2.3, 0.8, (sz * d) / 2.3, g);
    blockers.push(box(w, 2.4, d, "#8a5a33", 0, 2.8, 0, g));
    box(w + 0.6, 0.25, d + 0.6, "#4a2f1d", 0, 1.6, 0, g);
    const roof = mesh(new THREE.ConeGeometry(1, 2.4, 4).rotateY(Math.PI / 4), "#3b2a22", 0, 5.2, 0, g);
    roof.scale.set(w * 0.85, 1, d * 0.85);
    for (let i = 0; i < 4; i++) box(1.6, 0.4 * (4 - i), 0.45, "#6b4428", 0, 0.2 * (4 - i), d / 2 + 0.25 + i * 0.45, g);
    solids.push({ x, z, r: Math.max(w, d) / 2 + 0.6 });
  };

  // Lingkar 15 portal wilayah (urutan data, bukan posisi geografis)
  const portals = pois.filter((p) => p.kind === "portal");
  portals.forEach((p, i) => {
    const a = (i / portals.length) * Math.PI * 2;
    const x = Math.sin(a) * 34, z = Math.cos(a) * 34;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.lookAt(0, 0, 0);
    scene.add(g);
    for (const s of [-1, 1]) {
      cyl(0.3, 0.4, 4, "#5a161d", s * 1.7, 2, 0, g);
      solids.push({ x: x + Math.cos(a) * s * 1.7, z: z - Math.sin(a) * s * 1.7, r: 0.45 });
    }
    box(4.4, 0.6, 0.7, "#d4af37", 0, 4.3, 0, g);
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 96;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#2b0c10"; c.fillRect(0, 0, 512, 96);
    c.fillStyle = "#f7f4ec"; c.font = "600 34px Georgia"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(p.name, 256, 50, 490);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide }));
    sign.position.set(0, 5.1, 0);
    g.add(sign);
    spots.push({ id: p.id, x, z });
  });

  // Koleksi museum terbuka: penanda artefak
  pois.filter((p) => p.kind === "artefak").forEach((p, i) => {
    const x = -10 + i * 5, z = -18;
    cyl(0.8, 0.95, 1.1, "#f7f4ec", x, 0.55, z);
    mesh(new THREE.OctahedronGeometry(0.5), "#d4af37", x, 1.9, z).name = "gem";
    solids.push({ x, z, r: 1 });
    spots.push({ id: p.id, x, z });
  });

  house(-21, -8, 8, 5);
  house(21, -8, 4.5, 4.5);

  const person = (shirt: string) => {
    const g = new THREE.Group();
    mesh(new THREE.CapsuleGeometry(0.33, 0.55, 4, 12), shirt, 0, 1.15, 0, g);
    mesh(new THREE.SphereGeometry(0.27, 16, 12), "#c58c63", 0, 1.95, 0, g);
    mesh(new THREE.SphereGeometry(0.29, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#1d1512", 0, 2, 0, g);
    const limbs = [[-0.17, 0.75, 0.14], [0.17, 0.75, 0.14], [-0.46, 1.45, 0.09], [0.46, 1.45, 0.09]].map(([x, y, r]) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, 0);
      cyl(r, r * 0.8, 0.7, y < 1 ? "#2f3542" : shirt, 0, -0.35, 0, pivot);
      g.add(pivot);
      return pivot;
    });
    scene.add(g);
    return { g, limbs };
  };
  const hero = person("#1f6f78");
  hero.g.position.set(0, 0, 11);
  const guide = person("#5a161d");
  guide.g.position.set(5, 0, 7);
  solids.push({ x: 5, z: 7, r: 0.5 });
  spots.push({ id: "pemandu", x: 5, z: 7 });

  // Vegetasi (instanced)
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 3, 6), mat("#6b4a2b"), 90);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.5, 1), mat("#2f6b3a"), 90);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 90; i++) {
    const a = i * 2.4, r = 40 + ((i * 7) % 11);
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    trunks.setMatrixAt(i, m4.makeTranslation(x, 1.5, z));
    crowns.setMatrixAt(i, m4.makeTranslation(x, 3.6, z));
    solids.push({ x, z, r: 0.5 });
  }
  scene.add(trunks, crowns);

  const keys = new Set<string>();
  let yaw = 0, pitch = 0.35, dist = 9, vy = 0, t = 0, last = performance.now(), near: string | null = null, drag: { id: number; x: number; y: number } | null = null;
  const typing = () => paused();
  const kd = (e: KeyboardEvent) => {
    if (typing()) return;
    if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
    keys.add(e.code);
  };
  const ku = (e: KeyboardEvent) => keys.delete(e.code);
  const blur = () => keys.clear();
  addEventListener("keydown", kd); addEventListener("keyup", ku); addEventListener("blur", blur);
  const el = renderer.domElement;
  el.style.touchAction = "none";
  el.onpointerdown = (e) => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); };
  el.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    yaw -= (e.clientX - drag.x) * 0.005;
    pitch = THREE.MathUtils.clamp(pitch + (e.clientY - drag.y) * 0.004, 0.08, 1.1);
    drag.x = e.clientX; drag.y = e.clientY;
  };
  el.onpointerup = el.onpointercancel = () => { drag = null; };
  el.onwheel = (e) => { dist = THREE.MathUtils.clamp(dist + e.deltaY * 0.01, 5, 16); };

  const resize = () => {
    renderer.setSize(host.clientWidth, host.clientHeight);
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener("resize", resize);
  resize();

  const ray = new THREE.Raycaster();
  const mm = map.getContext("2d")!;
  const has = (...k: string[]) => (k.some((c) => keys.has(c)) ? 1 : 0);

  renderer.setAnimationLoop((now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const stop = paused();
    if (stop) keys.clear();
    let ix = has("KeyD", "ArrowRight") - has("KeyA", "ArrowLeft") + input.x;
    let iy = has("KeyW", "ArrowUp") - has("KeyS", "ArrowDown") + input.y;
    const len = Math.hypot(ix, iy);
    if (len > 1) { ix /= len; iy /= len; }
    const moving = !stop && len > 0.1;
    const speed = input.run || has("ShiftLeft", "ShiftRight") ? 10 : 5;
    const p = hero.g.position;
    if (moving) {
      const dx = -Math.sin(yaw) * iy + Math.cos(yaw) * ix;
      const dz = -Math.cos(yaw) * iy - Math.sin(yaw) * ix;
      p.x += dx * speed * dt; p.z += dz * speed * dt;
      // mundur: karakter tetap menghadap depan
      hero.g.rotation.y = iy < -0.5 ? Math.atan2(-dx, -dz) : Math.atan2(dx, dz);
      t += dt * speed * 1.8;
    }
    for (const s of solids) {
      const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), min = s.r + 0.4;
      if (d < min && d > 0) { p.x = s.x + (dx / d) * min; p.z = s.z + (dz / d) * min; }
    }
    const edge = Math.hypot(p.x, p.z);
    if (edge > 50) { p.x *= 50 / edge; p.z *= 50 / edge; }
    if (!stop && (keys.has("Space") || input.jump) && p.y === 0) vy = 7;
    input.jump = false;
    vy -= 20 * dt;
    p.y = Math.max(0, p.y + vy * dt);
    if (p.y === 0) vy = 0;
    const swing = moving ? Math.sin(t) * 0.7 : Math.sin(now / 700) * 0.04;
    hero.limbs.forEach((l, i) => (l.rotation.x = (i === 0 || i === 3 ? 1 : -1) * swing));
    guide.g.rotation.y = Math.atan2(p.x - 5, p.z - 7);
    guide.limbs[3].rotation.z = 0.3 + Math.sin(now / 400) * 0.2;
    scene.children.forEach((o) => { if (o.name === "gem") o.rotation.y += dt; });

    const target = new THREE.Vector3(p.x, p.y + 1.7, p.z);
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    ray.set(target, dir);
    ray.far = dist;
    const hit = ray.intersectObjects(blockers, false)[0];
    camera.position.copy(target).addScaledVector(dir, hit ? Math.max(hit.distance - 0.4, 1) : dist);
    camera.lookAt(target);

    const found = spots.find((s) => Math.hypot(p.x - s.x, p.z - s.z) < 3)?.id ?? null;
    if (found !== near) onNear((near = found));

    mm.clearRect(0, 0, 120, 120);
    for (const s of spots) {
      mm.fillStyle = s.id === "pemandu" ? "#4ade80" : pois.find((q) => q.id === s.id)?.kind === "portal" ? "#d4af37" : "#f7f4ec";
      mm.fillRect(58 + s.x * 1.15, 58 + s.z * 1.15, 4, 4);
    }
    mm.fillStyle = "#38bdf8";
    mm.beginPath(); mm.arc(60 + p.x * 1.15, 60 + p.z * 1.15, 4, 0, 7); mm.fill();
    renderer.render(scene, camera);
  });

  return {
    goTo(id: string) {
      const s = spots.find((q) => q.id === id);
      if (!s) return;
      const k = 1 - 2.6 / Math.hypot(s.x, s.z);
      hero.g.position.set(s.x * k, 0, s.z * k);
      yaw = Math.atan2(-s.x, -s.z);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("blur", blur); removeEventListener("resize", resize);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.MeshBasicMaterial;
          m.map?.dispose(); m.dispose();
        }
      });
      renderer.dispose();
      el.remove();
    },
  };
}
