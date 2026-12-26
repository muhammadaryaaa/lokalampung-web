import * as THREE from "three";

/** Pola geometris terinspirasi Tapis (pucuk rebung & lajur benang emas), bukan reproduksi motif tertentu. */
export function tapis(repeat = 1) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const band = (y: number, h: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(0, y, 512, h);
  };
  band(0, 512, "#5a161d");
  // Fine horizontal weave shimmer
  for (let y = 0; y < 512; y += 8) {
    g.fillStyle = y % 16 === 0 ? "rgba(43,12,16,0.22)" : "rgba(212,175,55,0.06)";
    g.fillRect(0, y, 512, 3);
  }
  // Major dark maroon bands
  band(320, 128, "#2b0c10");
  band(0, 40, "#2b0c10");
  // Gold borders
  for (const y of [40, 62, 296, 314, 452, 474]) band(y, 10, "#d4af37");
  for (const y of [52, 308, 464]) band(y, 4, "#f7e39c");

  // Pucuk rebung triangles
  for (let x = 0; x < 512; x += 64) {
    g.fillStyle = "#d4af37";
    g.beginPath();
    g.moveTo(x + 2, 286);
    g.lineTo(x + 32, 86);
    g.lineTo(x + 62, 286);
    g.closePath();
    g.fill();

    // Inner maroon notch
    g.fillStyle = "#5a161d";
    g.beginPath();
    g.moveTo(x + 17, 250);
    g.lineTo(x + 32, 146);
    g.lineTo(x + 47, 250);
    g.closePath();
    g.fill();

    // Tiny center gold diamond
    g.fillStyle = "#f7e39c";
    g.beginPath();
    g.moveTo(x + 32, 186);
    g.lineTo(x + 40, 214);
    g.lineTo(x + 32, 240);
    g.lineTo(x + 24, 214);
    g.closePath();
    g.fill();

    // Bottom lattice diamonds
    g.strokeStyle = "#d4af37";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x + 32, 336);
    g.lineTo(x + 56, 384);
    g.lineTo(x + 32, 432);
    g.lineTo(x + 8, 384);
    g.closePath();
    g.stroke();

    g.fillStyle = "#d4af37";
    g.beginPath();
    g.arc(x + 32, 384, 7, 0, Math.PI * 2);
    g.fill();
  }

  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.52, metalness: 0.14 });
}

/** Siger stilasi: sembilan lekuk (Pepadun) dengan rumbai emas. */
export function siger() {
  const s = new THREE.Shape();
  s.moveTo(-4.1, 0);
  s.lineTo(4.1, 0);
  for (let i = 8; i >= 0; i--) {
    const x = (i - 4) * 1.02;
    const top = 3.6 - Math.abs(i - 4) * 0.24;
    s.quadraticCurveTo(x + 0.48, 1.15, x + (i - 4) * 0.12, top);
    s.quadraticCurveTo(x - 0.12, 1.55, x - 0.51, 0.92);
  }
  const gold = new THREE.MeshStandardMaterial({
    color: "#e6be4c",
    metalness: 0.68,
    roughness: 0.26,
    emissive: "#4f3704",
    emissiveIntensity: 0.35,
  });
  const ruby = new THREE.MeshStandardMaterial({
    color: "#8e2a2f",
    metalness: 0.35,
    roughness: 0.2,
    emissive: "#3b0a0d",
    emissiveIntensity: 0.4,
  });
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }),
    gold
  );
  body.position.z = -0.17;
  body.castShadow = true;
  g.add(body);

  // Decorative lower rim bar
  const rim = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.28, 0.56), gold);
  rim.position.set(0, 0.08, 0);
  rim.castShadow = true;
  g.add(rim);

  // Hanging discs / rumbai
  const disc = new THREE.SphereGeometry(0.145, 10, 8);
  const jewel = new THREE.OctahedronGeometry(0.16);
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 0.49;
    const m = new THREE.Mesh(disc, gold);
    m.position.set(x, -0.32 - (i % 2) * 0.18, 0.24);
    g.add(m);
    if (i % 2 === 0 && Math.abs(i - 8) <= 6) {
      const r = new THREE.Mesh(jewel, ruby);
      r.position.set(x, 0.72, 0.28);
      g.add(r);
    }
  }
  return g;
}

/** Payung adat bertingkat: merah, kuning, putih. */
export function payung() {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string, y: number, metalness = 0.05) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.55, metalness }));
    m.position.y = y;
    m.castShadow = true;
    g.add(m);
  };
  g.name = "payung";
  add(new THREE.CylinderGeometry(0.065, 0.085, 4.1, 8), "#d4af37", 2.05, 0.55);
  add(new THREE.CylinderGeometry(0.26, 0.34, 0.22, 10), "#5a161d", 0.11);
  ["#b3202a", "#f2c230", "#f7f4ec"].forEach((c, i) => add(new THREE.ConeGeometry(1.25 - i * 0.3, 0.48, 18, 1, true), c, 3.05 + i * 0.56));
  add(new THREE.SphereGeometry(0.12, 10, 8), "#e6be4c", 4.5, 0.6);
  return g;
}

/** Model 3D khusus untuk 5 koleksi artefak budaya di area museum terbuka. */
export function artifactModel(slug: string, tapisMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#5c3820", roughness: 0.75 });
  const darkWood = new THREE.MeshStandardMaterial({ color: "#3b2314", roughness: 0.8 });
  const gold = new THREE.MeshStandardMaterial({ color: "#e6be4c", metalness: 0.65, roughness: 0.28 });
  const bamboo = new THREE.MeshStandardMaterial({ color: "#c9a45c", roughness: 0.6 });
  const roof = new THREE.MeshStandardMaterial({ color: "#34241c", roughness: 0.88 });
  const maroon = new THREE.MeshStandardMaterial({ color: "#5a161d", roughness: 0.6 });

  if (slug === "kain-tapis-lampung") {
    // Bingkai tenun kayu & kain tapis menggantung
    for (const sx of [-0.62, 0.62]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.5, 8), wood);
      post.position.set(sx, 0.75, 0);
      post.castShadow = true;
      g.add(post);
    }
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.48, 8), gold);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.y = 1.4;
    g.add(topBar);
    const botBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.38, 8), wood);
    botBar.rotation.z = Math.PI / 2;
    botBar.position.y = 0.24;
    g.add(botBar);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.12, 0.06), tapisMat);
    cloth.position.y = 0.82;
    cloth.castShadow = true;
    g.add(cloth);
  } else if (slug === "siger-mahkota-lampung") {
    // Bantal beludru marun + mahkota siger mini emas
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.72), maroon);
    cushion.position.y = 0.14;
    cushion.castShadow = true;
    g.add(cushion);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.75), gold);
    trim.position.y = 0.14;
    g.add(trim);
    const miniSiger = siger();
    miniSiger.scale.setScalar(0.14);
    miniSiger.position.set(0, 0.34, 0);
    g.add(miniSiger);
  } else if (slug === "gamolan-pekhing") {
    // Rangka kayu + 8 bilah bambu bertingkat + 2 tabuh
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.18, 0.64), darkWood);
    frame.position.y = 0.3;
    frame.castShadow = true;
    g.add(frame);
    for (const sx of [-0.55, 0.55]) {
      for (const sz of [-0.22, 0.22]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), wood);
        leg.position.set(sx, 0.15, sz);
        g.add(leg);
      }
    }
    for (let i = 0; i < 8; i++) {
      const len = 0.76 - i * 0.042;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.055, len), bamboo);
      slat.position.set(-0.56 + i * 0.16, 0.43, 0);
      slat.castShadow = true;
      g.add(slat);
    }
    // Two mallets (tabuh)
    for (let i = 0; i < 2; i++) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 6), wood);
      stick.rotation.z = Math.PI / 2 - 0.15 + i * 0.3;
      stick.rotation.y = 0.25 - i * 0.5;
      stick.position.set(-0.18 + i * 0.36, 0.51, 0.32);
      g.add(stick);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), gold);
      tip.position.set(-0.34 + i * 0.68, 0.54, 0.28);
      g.add(tip);
    }
  } else if (slug === "nuwo-sesat") {
    // Miniatur Nuwo Sesat (atap bertingkat, tiang, tangga)
    for (const sx of [-0.46, 0, 0.46]) for (const sz of [-0.28, 0.28]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.32, 6), darkWood);
      p.position.set(sx, 0.16, sz);
      g.add(p);
    }
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.78), wood);
    floor.position.y = 0.32;
    g.add(floor);
    const walls = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.38, 0.62), new THREE.MeshStandardMaterial({ color: "#8a5a33", roughness: 0.72 }));
    walls.position.y = 0.55;
    walls.castShadow = true;
    g.add(walls);
    const lis = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.11, 0.65), tapisMat);
    lis.position.y = 0.72;
    g.add(lis);
    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(0.88, 0.36, 4), roof);
    roof1.rotation.y = Math.PI / 4;
    roof1.scale.set(1.22, 1, 0.85);
    roof1.position.y = 0.96;
    roof1.castShadow = true;
    g.add(roof1);
    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.28, 4), roof);
    roof2.rotation.y = Math.PI / 4;
    roof2.position.y = 1.24;
    g.add(roof2);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), gold);
    finial.position.y = 1.42;
    g.add(finial);
  } else {
    // Miniatur Lamban Pesagi (atap limas curam & tiang panggung)
    for (const sx of [-0.36, 0.36]) for (const sz of [-0.32, 0.32]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.36, 6), darkWood);
      p.position.set(sx, 0.18, sz);
      g.add(p);
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.88), wood);
    deck.position.y = 0.36;
    g.add(deck);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.42, 0.74), new THREE.MeshStandardMaterial({ color: "#7d512e", roughness: 0.75 }));
    body.position.y = 0.6;
    body.castShadow = true;
    g.add(body);
    const steepRoof = new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.68, 4), roof);
    steepRoof.rotation.y = Math.PI / 4;
    steepRoof.position.y = 1.15;
    steepRoof.castShadow = true;
    g.add(steepRoof);
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 4), gold);
    ridge.position.y = 1.54;
    g.add(ridge);
  }

  return g;
}

/** Rumah adat Nuwo Sesat (visualisasi interpretatif modern-Lampung). */
export function buildNuwoSesat(tapisMat: THREE.Material, lanternMats: THREE.MeshStandardMaterial[]) {
  const g = new THREE.Group();
  const w = 9.4;
  const d = 5.6;
  const darkWood = new THREE.MeshStandardMaterial({ color: "#3d2516", roughness: 0.8 });
  const warmWood = new THREE.MeshStandardMaterial({ color: "#8a5a33", roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#2d201a", roughness: 0.86 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#e3bc45", metalness: 0.62, roughness: 0.3 });
  const maroonMat = new THREE.MeshStandardMaterial({ color: "#5a161d", roughness: 0.62 });

  // Stone foundation pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.26, d + 2.8), new THREE.MeshStandardMaterial({ color: "#8a8072", roughness: 0.9 }));
  pad.position.set(0, 0.13, 0.7);
  pad.receiveShadow = true;
  g.add(pad);

  // Stilts
  for (const sx of [-1, -0.5, 0, 0.5, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 1.75, 10), darkWood);
      post.position.set((sx * w) / 2.25, 0.95, (sz * d) / 2.3);
      post.castShadow = true;
      g.add(post);
      // Gold decorative ring on front pillars
      if (sz === 1) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 12), goldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set((sx * w) / 2.25, 1.55, (sz * d) / 2.3);
        g.add(ring);
      }
    }
  }

  // Deck + veranda
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.28, d + 1.4), darkWood);
  deck.position.set(0, 1.82, 0.35);
  deck.castShadow = deck.receiveShadow = true;
  g.add(deck);

  // Main body hall
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(w, 2.55, d), warmWood);
  mainBody.position.set(0, 3.22, 0);
  mainBody.castShadow = mainBody.receiveShadow = true;
  g.add(mainBody);

  // Tapis decorative fascia band around front & sides
  const lisFront = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.72, 0.1), tapisMat);
  lisFront.position.set(0, 4.12, d / 2 + 0.04);
  g.add(lisFront);

  // Recessed dark timber windows with gold frames
  for (let i = 0; i < 4; i++) {
    const wx = -w / 2 + (i + 0.5) * (w / 4);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.5, 0.14), goldMat);
    frame.position.set(wx, 2.86, d / 2 + 0.03);
    g.add(frame);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.32, 0.16), new THREE.MeshStandardMaterial({ color: "#2b0c10", emissive: "#ffb347", emissiveIntensity: 0.22 }));
    pane.position.set(wx, 2.86, d / 2 + 0.05);
    g.add(pane);
    lanternMats.push(pane.material as THREE.MeshStandardMaterial);
  }

  // Front balustrade railings
  for (let i = 0; i <= 12; i++) {
    if (Math.abs(i - 6) <= 1) continue;
    const rx = -w / 2 + (i * w) / 12;
    const bal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.85, 0.11), goldMat);
    bal.position.set(rx, 2.38, d / 2 + 0.88);
    g.add(bal);
  }
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w / 2 - 1.15, 0.12, 0.18), maroonMat);
    rail.position.set(side * (w / 4 + 0.6), 2.8, d / 2 + 0.88);
    g.add(rail);
  }

  // Stairs (Ijan Geladak) with side handrails
  for (let i = 0; i < 5; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.36 * (5 - i), 0.44), new THREE.MeshStandardMaterial({ color: "#6b4428", roughness: 0.78 }));
    step.position.set(0, 0.18 * (5 - i), d / 2 + 1.0 + i * 0.44);
    step.castShadow = step.receiveShadow = true;
    g.add(step);
  }

  // Two-tiered gable roof with gold ridge & finials
  const gable = new THREE.Shape([
    new THREE.Vector2(-d / 2 - 1.1, 0),
    new THREE.Vector2(d / 2 + 1.1, 0),
    new THREE.Vector2(0, 2.45),
  ]);
  const r1 = new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: w + 1.8, bevelEnabled: false }).rotateY(Math.PI / 2), roofMat);
  r1.position.set(-w / 2 - 0.9, 4.48, 0);
  r1.castShadow = true;
  g.add(r1);

  const upperGable = new THREE.Shape([
    new THREE.Vector2(-d / 2 - 0.1, 0),
    new THREE.Vector2(d / 2 + 0.1, 0),
    new THREE.Vector2(0, 1.5),
  ]);
  const r2 = new THREE.Mesh(new THREE.ExtrudeGeometry(upperGable, { depth: w * 0.56, bevelEnabled: false }).rotateY(Math.PI / 2), maroonMat);
  r2.position.set(-(w * 0.56) / 2, 6.1, 0);
  r2.castShadow = true;
  g.add(r2);

  // Gold ridge bar & mini Siger on front gable
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(w * 0.58 + 0.3, 0.2, 0.26), goldMat);
  ridge.position.set(0, 7.62, 0);
  g.add(ridge);
  for (const sx of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.95, 4), goldMat);
    fin.position.set(sx * (w * 0.29 + 0.1), 8.05, 0);
    g.add(fin);
  }
  const crest = siger();
  crest.scale.setScalar(0.28);
  crest.position.set(0, 5.15, d / 2 + 0.48);
  g.add(crest);

  // Hanging veranda lanterns
  for (const sx of [-2.4, 2.4]) {
    const lm = new THREE.MeshStandardMaterial({ color: "#ffe59b", emissive: "#ffae36", emissiveIntensity: 0.7, roughness: 0.3 });
    lanternMats.push(lm);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 8), lm);
    bulb.position.set(sx, 3.65, d / 2 + 0.85);
    g.add(bulb);
  }

  return { g, blocker: mainBody, radius: 5.9 };
}

/** Rumah adat Lamban Pesagi (visualisasi interpretatif modern-Lampung). */
export function buildLambanPesagi(tapisMat: THREE.Material, lanternMats: THREE.MeshStandardMaterial[]) {
  const g = new THREE.Group();
  const w = 5.4;
  const d = 5.2;
  const darkWood = new THREE.MeshStandardMaterial({ color: "#3d2516", roughness: 0.82 });
  const warmWood = new THREE.MeshStandardMaterial({ color: "#7d512e", roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#2d201a", roughness: 0.9 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#e3bc45", metalness: 0.62, roughness: 0.3 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.24, d + 2.4), new THREE.MeshStandardMaterial({ color: "#8a8072", roughness: 0.9 }));
  pad.position.set(0, 0.12, 0.6);
  pad.receiveShadow = true;
  g.add(pad);

  // Tall wooden stilts with cross bracing
  for (const sx of [-1, 0, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 1.95, 10), darkWood);
      post.position.set((sx * w) / 2.25, 1.05, (sz * d) / 2.25);
      post.castShadow = true;
      g.add(post);
    }
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.26, d + 1.2), darkWood);
  deck.position.set(0, 2.02, 0.3);
  deck.castShadow = deck.receiveShadow = true;
  g.add(deck);

  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(w, 2.35, d), warmWood);
  mainBody.position.set(0, 3.3, 0);
  mainBody.castShadow = mainBody.receiveShadow = true;
  g.add(mainBody);

  const lisFront = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.56, 0.1), tapisMat);
  lisFront.position.set(0, 4.1, d / 2 + 0.04);
  g.add(lisFront);

  // Windows with warm glow at night
  for (const wx of [-1.45, 1.45]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.15, 0.14), goldMat);
    frame.position.set(wx, 3.12, d / 2 + 0.03);
    g.add(frame);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.98, 0.16), new THREE.MeshStandardMaterial({ color: "#2b0c10", emissive: "#ffb347", emissiveIntensity: 0.22 }));
    pane.position.set(wx, 3.12, d / 2 + 0.05);
    g.add(pane);
    lanternMats.push(pane.material as THREE.MeshStandardMaterial);
  }

  // Front stairs
  for (let i = 0; i < 5; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.38 * (5 - i), 0.42), new THREE.MeshStandardMaterial({ color: "#6b4428", roughness: 0.8 }));
    step.position.set(0, 0.19 * (5 - i), d / 2 + 0.85 + i * 0.42);
    step.castShadow = step.receiveShadow = true;
    g.add(step);
  }

  // Iconic steep pyramid (limas) roof
  const steepRoof = new THREE.Mesh(new THREE.ConeGeometry(4.85, 3.85, 4), roofMat);
  steepRoof.rotation.y = Math.PI / 4;
  steepRoof.position.set(0, 6.28, 0);
  steepRoof.castShadow = true;
  g.add(steepRoof);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.9, 4), goldMat);
  finial.position.set(0, 8.48, 0);
  g.add(finial);

  for (const sx of [-1.8, 1.8]) {
    const lm = new THREE.MeshStandardMaterial({ color: "#ffe59b", emissive: "#ffae36", emissiveIntensity: 0.7, roughness: 0.3 });
    lanternMats.push(lm);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.3, 8), lm);
    bulb.position.set(sx, 3.65, d / 2 + 0.75);
    g.add(bulb);
  }

  return { g, blocker: mainBody, radius: 4.5 };
}

/** Tiang lampu taman modern-Lampung yang menyala hangat saat senja & malam. */
export function buildLampPost(lanternMats: THREE.MeshStandardMaterial[]): THREE.Group {
  const g = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: "#2b0c10", metalness: 0.35, roughness: 0.48 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#d4af37", metalness: 0.65, roughness: 0.3 });
  const lm = new THREE.MeshStandardMaterial({ color: "#fff0bf", emissive: "#ffaa33", emissiveIntensity: 0.6, roughness: 0.25 });
  lanternMats.push(lm);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.45, 8), postMat);
  base.position.y = 0.22;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.4, 8), postMat);
  pole.position.y = 2.05;
  pole.castShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 12), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 3.6;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.42, 6), lm);
  glass.position.y = 3.88;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 6), goldMat);
  cap.position.y = 4.2;

  g.add(base, pole, collar, glass, cap);
  return g;
}

export function lanskap(scene: THREE.Scene, lanternMats: THREE.MeshStandardMaterial[]) {
  const std = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, flatShading: true, ...extra });

  // Laut & pantai bergradasi halus
  const sea = new THREE.Mesh(
    new THREE.CircleGeometry(320, 64).rotateX(-Math.PI / 2),
    std("#1f7a8c", { roughness: 0.2, metalness: 0.32, flatShading: false })
  );
  sea.position.y = -0.7;
  const beach = new THREE.Mesh(new THREE.CylinderGeometry(55, 60, 0.85, 64), std("#dec594"));
  beach.position.y = -0.56;
  scene.add(sea, beach);

  // Jalan batu modern dari alun-alun ke area utama (utara, selatan, timur, barat)
  const pathMat = new THREE.MeshStandardMaterial({ color: "#d9ccb4", roughness: 0.85 });
  const paths: [number, number, number, number, number][] = [
    [0, -15, 2.8, 12, 0], // ke museum artefak utara
    [0, 17, 2.8, 11, 0], // ke jalur sejarah selatan
    [-16, -6, 9.5, 2.6, 0.25], // ke Nuwo Sesat barat
    [16, -6, 9.5, 2.6, -0.25], // ke Lamban Pesagi timur
  ];
  for (const [x, z, w, d, ry] of paths) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), pathMat);
    p.position.set(x, 0.025, z);
    p.rotation.y = ry;
    p.receiveShadow = true;
    scene.add(p);
  }

  // Perbukitan di utara (latar, bukan peta geografis)
  [
    [0, -125, 44, 48],
    [-64, -108, 28, 36],
    [58, -114, 32, 40],
    [-108, -62, 22, 32],
    [110, -52, 24, 34],
  ].forEach(([x, z, h, r], i) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 11), std(i ? "#3f6b58" : "#355f50"));
    m.position.set(x, h / 2 - 1, z);
    scene.add(m);
  });

  // Lampu taman modern-Lampung mengelilingi plaza
  const spots: { x: number; z: number; r: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const lp = buildLampPost(lanternMats);
    const x = Math.sin(a) * 12.8;
    const z = Math.cos(a) * 12.8;
    lp.position.set(x, 0, z);
    scene.add(lp);
    spots.push({ x, z, r: 0.35 });
  }

  // Bangku kayu taman di 4 penjuru plaza
  const benchMat = new THREE.MeshStandardMaterial({ color: "#5c3820", roughness: 0.78 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const b = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.62), benchMat);
    seat.position.y = 0.48;
    seat.castShadow = seat.receiveShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 0.1), benchMat);
    back.position.set(0, 0.76, -0.26);
    b.add(seat, back);
    for (const sx of [-0.85, 0.85]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.56), new THREE.MeshStandardMaterial({ color: "#2b0c10" }));
      leg.position.set(sx, 0.24, 0);
      b.add(leg);
    }
    b.position.set(Math.sin(a) * 9.1, 0, Math.cos(a) * 9.1);
    b.lookAt(0, 0, 0);
    scene.add(b);
    spots.push({ x: b.position.x, z: b.position.z, r: 0.65 });
  }

  // Pohon kelapa (instanced agar ringan di ponsel)
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.28, 6, 6), std("#7a5a38"), 42);
  const leafGeo = new THREE.ConeGeometry(0.5, 3, 4).rotateZ(-Math.PI / 2).translate(1.5, 0, 0).scale(1, 0.12, 1);
  const leaves = new THREE.InstancedMesh(leafGeo, std("#3e7d35"), 294);
  const d = new THREE.Object3D();
  for (let i = 0; i < 42; i++) {
    const a = i * 2.38;
    const r = 41 + ((i * 7) % 10);
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    d.position.set(x, 3, z);
    d.rotation.set(0, 0, 0);
    d.updateMatrix();
    trunk.setMatrixAt(i, d.matrix);
    for (let j = 0; j < 7; j++) {
      d.position.y = 6;
      d.rotation.set(0, j * 0.9 + i, -0.3, "YXZ");
      d.updateMatrix();
      leaves.setMatrixAt(i * 7 + j, d.matrix);
    }
    spots.push({ x, z, r: 0.5 });
  }
  scene.add(trunk, leaves);

  // Semak tropis & bunga hias marun/emas (instanced)
  const bushes = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.68, 0), std("#366939"), 28);
  const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 6, 6), new THREE.MeshStandardMaterial({ color: "#e8b93a", roughness: 0.6 }), 28);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + 0.12;
    const r = 20 + (i % 3) * 8.5;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (Math.abs(x) < 4 && z > -22 && z < 26) continue;
    d.position.set(x, 0.35, z);
    d.scale.setScalar(0.75 + (i % 3) * 0.2);
    d.rotation.set(0, i, 0);
    d.updateMatrix();
    bushes.setMatrixAt(i, d.matrix);
    d.position.y = 0.78;
    d.scale.setScalar(1);
    d.updateMatrix();
    flowers.setMatrixAt(i, d.matrix);
  }
  scene.add(bushes, flowers);

  // Perahu layar kecil mengayun di laut
  const boats = [0, 1, 2].map((i) => {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 3.6), new THREE.MeshStandardMaterial({ color: "#5c3820", roughness: 0.78 }));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.1, 6), new THREE.MeshStandardMaterial({ color: "#3b2314" }));
    mast.position.y = 1.6;
    const sail = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.5, 3), new THREE.MeshStandardMaterial({ color: i === 1 ? "#f7f4ec" : "#e8cf7a", side: THREE.DoubleSide }));
    sail.position.set(0, 1.9, 0.4);
    sail.rotation.x = 0.08;
    b.add(hull, mast, sail);
    const baseAngle = i * 2.1 + 0.6;
    b.userData = { baseAngle, rad: 78 + i * 16 };
    scene.add(b);
    return b;
  });

  // Burung melayang di langit
  const birdGeo = new THREE.BufferGeometry();
  birdGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([-0.7, 0.1, 0, 0, 0, 0.2, 0, 0, -0.2, 0.7, 0.1, 0, 0, 0, -0.2, 0, 0, 0.2], 3)
  );
  birdGeo.computeVertexNormals();
  const birds = [0, 1, 2, 3, 4].map((i) => {
    const m = new THREE.Mesh(birdGeo, new THREE.MeshBasicMaterial({ color: "#f7f4ec", side: THREE.DoubleSide }));
    m.userData = { a: i * 1.25, h: 17 + (i % 3) * 3.5, rad: 22 + (i % 2) * 14 };
    scene.add(m);
    return m;
  });

  // Partikel cahaya emas lembut di sekitar alun-alun Siger
  const dustCount = 48;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2 + Math.random() * 14;
    dustPos[i * 3] = Math.sin(a) * r;
    dustPos[i * 3 + 1] = 1.1 + Math.random() * 6.5;
    dustPos[i * 3 + 2] = Math.cos(a) * r;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: "#f7d774", size: 0.18, transparent: true, opacity: 0.75, depthWrite: false })
  );
  scene.add(dust);

  // Angin pada daun kelapa, buih ombak, ayunan payung, perahu & burung
  const time = { value: 0 };
  (leaves.material as THREE.MeshStandardMaterial).onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.vertexShader =
      "uniform float uTime;\n" +
      sh.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntransformed.y += sin(uTime * 1.8 + instanceMatrix[3][0] + instanceMatrix[0][0] * 3.0) * transformed.x * 0.12;"
      );
  };
  const foam = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(59, 59.6, 96).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true })
    );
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
    scene.children.forEach((o) => {
      if (o.name === "payung") o.rotation.z = Math.sin(s * 1.4 + o.position.x) * 0.035;
    });
    boats.forEach((b, i) => {
      const a = b.userData.baseAngle + s * 0.035 * (i % 2 === 0 ? 1 : -1);
      b.position.set(Math.sin(a) * b.userData.rad, -0.42 + Math.sin(s * 1.3 + i) * 0.12, Math.cos(a) * b.userData.rad);
      b.rotation.y = a + (i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2);
      b.rotation.z = Math.sin(s * 1.1 + i) * 0.06;
    });
    birds.forEach((b, i) => {
      const a = b.userData.a + s * 0.22;
      b.position.set(Math.sin(a) * b.userData.rad, b.userData.h + Math.sin(s * 2 + i) * 0.8, Math.cos(a) * b.userData.rad);
      b.rotation.y = a + Math.PI / 2;
      b.scale.y = 0.6 + Math.sin(s * 6 + i * 2) * 0.5;
    });
    dust.rotation.y = s * 0.04;
    dust.position.y = Math.sin(s * 0.5) * 0.25;
  };
  return spots;
}
