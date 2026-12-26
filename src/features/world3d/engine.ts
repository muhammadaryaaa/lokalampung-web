import * as THREE from "three";
import { lanskap, payung, siger, tapis } from "./lampung";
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
  scene.background = new THREE.Color("#f2c79a");
  scene.fog = new THREE.Fog("#f2c79a", 60, 230);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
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
  cyl(4, 4.6, 1.2, "#5a161d", 0, 0.6, 0, scene, 24);
  const crown = siger();
  crown.position.y = 2;
  crown.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; blockers.push(o); } });
  scene.add(crown);
  solids.push({ x: 0, z: 0, r: 4.7 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(10, 12, 64).rotateX(-Math.PI / 2), tapis(1));
  const uv = ring.geometry.attributes.uv, pos = ring.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.atan2(pos.getZ(i), pos.getX(i)) / (Math.PI * 2)) * 24, (Math.hypot(pos.getX(i), pos.getZ(i)) - 10) / 2);
  ring.position.y = 0.06;
  scene.add(ring);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39, u = payung();
    u.position.set(Math.sin(a) * 16, 0, Math.cos(a) * 16);
    scene.add(u);
    solids.push({ x: u.position.x, z: u.position.z, r: 0.2 });
  }

  // Rumah panggung (representasi, bukan rekonstruksi)
  const house = (x: number, z: number, w: number, d: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.lookAt(0, 0, 0);
    scene.add(g);
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) cyl(0.2, 0.25, 1.6, "#4a2f1d", (sx * w) / 2.3, 0.8, (sz * d) / 2.3, g);
    blockers.push(box(w, 2.4, d, "#8a5a33", 0, 2.8, 0, g));
    box(w + 0.6, 0.25, d + 0.6, "#4a2f1d", 0, 1.6, 0, g);
    const gable = new THREE.Shape([new THREE.Vector2(-d / 2 - 0.8, 0), new THREE.Vector2(d / 2 + 0.8, 0), new THREE.Vector2(0, 2.8)]);
    mesh(new THREE.ExtrudeGeometry(gable, { depth: w + 1.4, bevelEnabled: false }).rotateY(Math.PI / 2), "#3b2a22", -w / 2 - 0.7, 4, 0, g);
    box(w + 1.6, 0.18, 0.25, "#d4af37", 0, 6.8, 0, g);
    for (const sx of [-1, 1]) mesh(new THREE.ConeGeometry(0.25, 1.1, 4), "#d4af37", sx * (w / 2 + 0.7), 7.4, 0, g);
    const lis = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.65, 0.08), tapis(w / 2));
    lis.position.set(0, 3.65, d / 2 + 0.05);
    g.add(lis);
    for (let i = 0; i < 4; i++) box(0.6, 1.4, 0.1, "#2b0c10", -w / 2 + (i + 0.5) * (w / 4), 2.5, d / 2 + 0.02, g);
    for (let i = 0; i <= 10; i++) if (Math.abs(i - 5) > 1) box(0.12, 0.8, 0.12, "#d4af37", -w / 2 + (i * w) / 10, 2.1, d / 2 + 0.28, g);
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
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.8, 0.7), tapis(2));
    lintel.position.y = 4.2;
    const top = siger();
    top.scale.setScalar(0.42);
    top.position.set(0, 5.8, -0.05);
    g.add(lintel, top);
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 96;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#2b0c10"; c.fillRect(0, 0, 512, 96);
    c.fillStyle = "#f7f4ec"; c.font = "600 34px Georgia"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(p.name, 256, 50, 490);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide }));
    sign.position.set(0, 5.1, 0.45);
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
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.45, 16, 1, true), tapis(3));
    sash.position.y = 0.9;
    if (shirt === "#5a161d") g.add(sash);
    scene.add(g);
    return { g, limbs };
  };
  const hero = person("#1f6f78");
  hero.g.position.set(0, 0, 11);
  const guide = person("#5a161d");
  guide.g.position.set(5, 0, 7);
  solids.push({ x: 5, z: 7, r: 0.5 });
  spots.push({ id: "pemandu", x: 5, z: 7 });

  // Jalur sejarah di selatan: enam tugu dengan penanda berbeda
  pois.filter((p) => p.kind === "sejarah").forEach((p, i) => {
    const a = (i - 2.5) * 0.45;
    const g = new THREE.Group();
    g.position.set(Math.sin(a) * 23, 0, Math.cos(a) * 23);
    g.lookAt(0, 0, 0);
    scene.add(g);
    cyl(1.5, 1.7, 0.4, "#5a161d", 0, 0.2, 0, g);
    if (i === 0) for (const x of [-0.7, 0, 0.7]) cyl(0.18, 0.3, 2 - Math.abs(x), "#77736a", x, 1.3, 0, g, 6);
    if (i === 1) { box(2.4, 0.5, 0.8, "#6b4428", 0, 0.9, 0, g); box(0.1, 2, 0.1, "#4a2f1d", 0, 2, 0, g); box(1.1, 1.1, 0.05, "#f7f4ec", 0.6, 2.3, 0, g); }
    if (i === 2) box(1.2, 2.2, 0.45, "#77736a", 0, 1.5, 0, g);
    if (i === 3) box(1.8, 1.1, 0.1, "#b87333", 0, 1.5, 0, g);
    if (i === 4) { box(1.6, 1.1, 1.3, "#8a5a33", 0, 0.95, 0, g); mesh(new THREE.ConeGeometry(1.4, 0.9, 4), "#3b2a22", 0, 1.95, 0, g); }
    if (i === 5) g.add(payung());
    solids.push({ x: g.position.x, z: g.position.z, r: 1.7 });
    spots.push({ id: p.id, x: g.position.x, z: g.position.z });
  });

  solids.push(...lanskap(scene));

  const keys = new Set<string>();
  let vx = 0, vz = 0, yaw = 0, pitch = 0.35, dist = 9, vy = 0, t = 0, last = performance.now(), near: string | null = null, drag: { id: number; x: number; y: number } | null = null;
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

  const folk = ["#b7791f", "#2f6b3a", "#6b4c9a"].map((c, i) => ({ ...person(c), a: i * 2.1 }));
  const follow = new THREE.Vector3(0, 1.7, 11);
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
    const want = !stop && len > 0.1;
    const speed = input.run || has("ShiftLeft", "ShiftRight") ? 10 : 5;
    const p = hero.g.position;
    const tx = want ? (-Math.sin(yaw) * iy + Math.cos(yaw) * ix) * speed : 0;
    const tz = want ? (-Math.cos(yaw) * iy - Math.sin(yaw) * ix) * speed : 0;
    const ease = 1 - Math.exp(-dt * (want ? 9 : 12));
    vx += (tx - vx) * ease; vz += (tz - vz) * ease;
    p.x += vx * dt; p.z += vz * dt;
    const pace = Math.hypot(vx, vz);
    if (want) {
      // mundur: karakter tetap menghadap depan
      const face = iy < -0.5 ? Math.atan2(-tx, -tz) : Math.atan2(tx, tz);
      const diff = Math.atan2(Math.sin(face - hero.g.rotation.y), Math.cos(face - hero.g.rotation.y));
      hero.g.rotation.y += diff * (1 - Math.exp(-dt * 12));
    }
    t += dt * pace * 1.8;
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
    const amp = Math.min(pace / 8, 0.95);
    const swing = Math.sin(t) * amp + Math.sin(now / 700) * 0.04;
    const air = p.y > 0.05;
    hero.limbs.forEach((l, i) => {
      const goal = air ? (i < 2 ? -0.5 : -2.2) : (i === 0 || i === 3 ? 1 : -1) * swing;
      l.rotation.x += (goal - l.rotation.x) * (1 - Math.exp(-dt * 18));
    });
    hero.g.children[0].position.y = 1.15 + Math.abs(Math.sin(t)) * amp * 0.09 + Math.sin(now / 600) * 0.012;
    hero.g.rotation.x += (pace * 0.017 - hero.g.rotation.x) * ease;
    for (const f of folk) {
      // warga berkeliling; berhenti saat didekati
      const close = Math.hypot(p.x - f.g.position.x, p.z - f.g.position.z) < 2.5;
      if (!close) f.a += dt * 0.11;
      f.g.position.set(Math.sin(f.a) * 14.5, 0, Math.cos(f.a) * 14.5);
      f.g.rotation.y = close ? Math.atan2(p.x - f.g.position.x, p.z - f.g.position.z) : f.a + Math.PI / 2;
      const step = close ? 0 : Math.sin(now / 190 + f.a * 9) * 0.45;
      f.limbs.forEach((l, i) => (l.rotation.x = (i === 0 || i === 3 ? 1 : -1) * step));
    }
    scene.userData.tick?.(now / 1000);
    guide.g.rotation.y = Math.atan2(p.x - 5, p.z - 7);
    guide.limbs[3].rotation.z = 0.3 + Math.sin(now / 400) * 0.2;
    scene.children.forEach((o) => { if (o.name === "gem") o.rotation.y += dt; });

    const target = follow.lerp(new THREE.Vector3(p.x, p.y * 0.6 + 1.7, p.z), 1 - Math.exp(-dt * 8));
    camera.fov += ((pace > 7 ? 62 : 55) - camera.fov) * (1 - Math.exp(-dt * 4));
    camera.updateProjectionMatrix();
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    ray.set(target, dir);
    ray.far = dist;
    const hit = ray.intersectObjects(blockers, false)[0];
    camera.position.copy(target).addScaledVector(dir, hit ? Math.max(hit.distance - 0.4, 1) : dist);
    camera.lookAt(target);
    // sembunyikan payung yang menghalangi pandangan ke karakter
    const sight = new THREE.Line3(camera.position.clone().setY(0), target.clone().setY(0));
    const tmp = new THREE.Vector3();
    for (const o of scene.children) if (o.name === "payung") o.visible = sight.closestPointToPoint(o.position, true, tmp).distanceTo(o.position) > 1.5;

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
      vx = vz = 0;
      follow.set(s.x * k, 1.7, s.z * k);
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
