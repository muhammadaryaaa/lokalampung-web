import * as THREE from "three";

/** Pola geometris terinspirasi Tapis (pucuk rebung & lajur benang emas), bukan reproduksi motif tertentu. */
export function tapis(repeat = 1) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const band = (y: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(0, y, 256, h); };
  band(0, 256, "#5a161d");
  for (const y of [8, 26, 150, 168, 236]) band(y, 7, "#d4af37");
  band(184, 44, "#2b0c10");
  g.fillStyle = "#d4af37";
  for (let x = 0; x < 256; x += 32) {
    g.beginPath(); g.moveTo(x, 140); g.lineTo(x + 16, 46); g.lineTo(x + 32, 140); g.fill();
    g.fillRect(x + 10, 196, 12, 20);
  }
  g.fillStyle = "#5a161d";
  for (let x = 16; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 76); g.lineTo(x + 7, 116); g.lineTo(x - 7, 116); g.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
}

/** Siger stilasi: sembilan lekuk (Pepadun) dengan rumbai. */
export function siger() {
  const s = new THREE.Shape();
  s.moveTo(-4, 0);
  s.lineTo(4, 0);
  for (let i = 8; i >= 0; i--) {
    const x = (i - 4) * 1.02, top = 3.4 - Math.abs(i - 4) * 0.22;
    s.quadraticCurveTo(x + 0.45, 1.1, x + (i - 4) * 0.12, top);
    s.quadraticCurveTo(x - 0.1, 1.5, x - 0.51, 0.9);
  }
  const gold = new THREE.MeshStandardMaterial({ color: "#e3bc45", metalness: 0.55, roughness: 0.32, emissive: "#4a3405" });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelSize: 0.08, bevelThickness: 0.08 }), gold));
  const disc = new THREE.SphereGeometry(0.14, 8, 6);
  for (let i = 0; i < 17; i++) {
    const m = new THREE.Mesh(disc, gold);
    m.position.set((i - 8) * 0.48, -0.3 - (i % 2) * 0.18, 0.2);
    g.add(m);
  }
  return g;
}

/** Payung adat bertingkat: putih, kuning, merah. */
export function payung() {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string, y: number) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }));
    m.position.y = y;
    g.add(m);
  };
  g.name = "payung";
  add(new THREE.CylinderGeometry(0.06, 0.06, 4, 6), "#d4af37", 2);
  ["#b3202a", "#f2c230", "#f7f4ec"].forEach((c, i) => add(new THREE.ConeGeometry(1.2 - i * 0.3, 0.45, 16, 1, true), c, 3 + i * 0.55));
  return g;
}

export function lanskap(scene: THREE.Scene) {
  const std = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, ...extra });
  const sea = new THREE.Mesh(new THREE.CircleGeometry(300, 64).rotateX(-Math.PI / 2), std("#1f7a8c", { roughness: 0.25, metalness: 0.3, flatShading: false }));
  sea.position.y = -0.7;
  const beach = new THREE.Mesh(new THREE.CylinderGeometry(55, 59, 0.8, 64), std("#d9c08f"));
  beach.position.y = -0.55;
  scene.add(sea, beach);
  // Perbukitan di utara (latar, bukan peta geografis)
  [[0, -120, 42, 45], [-60, -105, 26, 34], [55, -112, 30, 38], [-105, -60, 20, 30], [108, -50, 22, 32]].forEach(([x, z, h, r], i) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 11), std(i ? "#3f6b58" : "#355f50"));
    m.position.set(x, h / 2 - 1, z);
    scene.add(m);
  });
  // Pohon kelapa
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.28, 6, 6), std("#7a5a38"), 40);
  const leafGeo = new THREE.ConeGeometry(0.5, 3, 4).rotateZ(-Math.PI / 2).translate(1.5, 0, 0).scale(1, 0.12, 1);
  const leaves = new THREE.InstancedMesh(leafGeo, std("#3e7d35"), 280);
  const d = new THREE.Object3D();
  const spots: { x: number; z: number; r: number }[] = [];
  for (let i = 0; i < 40; i++) {
    const a = i * 2.4, r = 41 + ((i * 7) % 10), x = Math.sin(a) * r, z = Math.cos(a) * r;
    d.position.set(x, 3, z); d.rotation.set(0, 0, 0); d.updateMatrix();
    trunk.setMatrixAt(i, d.matrix);
    for (let j = 0; j < 7; j++) {
      d.position.y = 6; d.rotation.set(0, j * 0.9 + i, -0.3, "YXZ"); d.updateMatrix();
      leaves.setMatrixAt(i * 7 + j, d.matrix);
    }
    spots.push({ x, z, r: 0.5 });
  }
  scene.add(trunk, leaves);
  // Angin pada daun kelapa, buih ombak, dan ayunan payung
  const time = { value: 0 };
  (leaves.material as THREE.MeshStandardMaterial).onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.vertexShader = "uniform float uTime;\n" + sh.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\ntransformed.y += sin(uTime * 1.8 + instanceMatrix[3][0] + instanceMatrix[0][0] * 3.0) * transformed.x * 0.12;");
  };
  const foam = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(59, 59.5, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true }));
    m.position.y = -0.65;
    scene.add(m);
    return m;
  });
  scene.userData.tick = (s: number) => {
    time.value = s;
    sea.position.y = -0.75 + Math.sin(s * 0.9) * 0.07;
    foam.forEach((m, i) => {
      const k = (s * 0.18 + i / 3) % 1;
      m.scale.setScalar(1.1 - k * 0.11);
      m.material.opacity = Math.sin(k * Math.PI) * 0.7;
    });
    scene.children.forEach((o) => { if (o.name === "payung") o.rotation.z = Math.sin(s * 1.4 + o.position.x) * 0.035; });
  };
  return spots;
}
