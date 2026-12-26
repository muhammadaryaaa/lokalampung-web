import * as THREE from "three";

export type HeadgearType = "peci" | "siger" | "sanggul" | "hijab" | "ikat" | "none";

export interface CharacterLook {
  skin: string;
  shirt: string;
  bottom: string;
  accent: string;
  hair: string;
  headgear: HeadgearType;
  sash?: boolean;
  isFemale?: boolean;
  scale?: number;
  prop?: "lantern" | "scroll" | "none";
}

export interface CharacterRig {
  g: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  limbs: [THREE.Group, THREE.Group, THREE.Group, THREE.Group]; // [leftLeg, rightLeg, leftArm, rightArm]
  dispose: () => void;
}

const faceCache = new Map<string, THREE.CanvasTexture>();

function createFaceTexture(skin: string, isFemale: boolean, hairColor: string): THREE.CanvasTexture {
  const key = `${skin}|${isFemale}|${hairColor}`;
  const cached = faceCache.get(key);
  if (cached) return cached;

  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext("2d")!;

  // Base skin tone
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle shading at temples & chin for warmth
  const grad = ctx.createRadialGradient(128, 122, 24, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,245,230,0.16)");
  grad.addColorStop(1, "rgba(70,35,18,0.18)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Soft cheek blush
  ctx.fillStyle = isFemale ? "rgba(214,96,96,0.22)" : "rgba(195,95,78,0.12)";
  ctx.beginPath();
  ctx.ellipse(88, 152, 18, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(168, 152, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyebrows
  ctx.strokeStyle = hairColor;
  ctx.lineWidth = isFemale ? 4.5 : 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(82, 105);
  ctx.quadraticCurveTo(98, 97, 114, 104);
  ctx.moveTo(142, 104);
  ctx.quadraticCurveTo(158, 97, 174, 105);
  ctx.stroke();

  // Eyes (sclera + iris + pupil + specular catchlight)
  const drawEye = (cx: number) => {
    ctx.fillStyle = "#faf7f2";
    ctx.beginPath();
    ctx.ellipse(cx, 125, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris
    ctx.fillStyle = "#3a2216";
    ctx.beginPath();
    ctx.arc(cx, 126, 7.2, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = "#120c09";
    ctx.beginPath();
    ctx.arc(cx, 126, 4.1, 0, Math.PI * 2);
    ctx.fill();

    // Catchlight
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx - 2.6, 123, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Upper eyelid line
    ctx.strokeStyle = "#1c120d";
    ctx.lineWidth = isFemale ? 3.8 : 2.6;
    ctx.beginPath();
    ctx.arc(cx, 126, 13.5, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  };
  drawEye(98);
  drawEye(158);

  // Subtle nose bridge shadow
  ctx.strokeStyle = "rgba(95,52,28,0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 126);
  ctx.quadraticCurveTo(124, 146, 128, 152);
  ctx.stroke();

  // Warm smile
  ctx.strokeStyle = isFemale ? "#9d3a3a" : "#7c3f2c";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(108, 173);
  ctx.quadraticCurveTo(128, 187, 148, 173);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  faceCache.set(key, tex);
  return tex;
}

export function createCharacter(look: CharacterLook, tapisMat: THREE.Material): CharacterRig {
  const g = new THREE.Group();
  const body = new THREE.Group();
  const head = new THREE.Group();
  g.add(body);
  body.add(head);

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];

  const mkMat = (color: string, roughness = 0.72, metalness = 0.05) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    ownedMats.push(m);
    return m;
  };
  const mkGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    ownedGeos.push(geo);
    return geo;
  };
  const addMesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const skinMat = mkMat(look.skin, 0.58);
  const shirtMat = mkMat(look.shirt, 0.65);
  const bottomMat = mkMat(look.bottom, 0.75);
  const accentMat = mkMat(look.accent, 0.38, 0.35);
  const hairMat = mkMat(look.hair, 0.8);
  const shoeMat = mkMat("#241914", 0.55);

  // Torso (layered tunic/baju kurung)
  const torso = addMesh(mkGeo(new THREE.CylinderGeometry(0.26, 0.31, 0.68, 14)), shirtMat, 0, 1.24, 0, body);
  torso.scale.set(1.08, 1, 0.74);

  // Shoulders collar & gold trim
  const collar = addMesh(mkGeo(new THREE.TorusGeometry(0.17, 0.032, 8, 18)), accentMat, 0, 1.56, 0, body);
  collar.rotation.x = Math.PI / 2;

  // Belt / waistband with gold buckle
  addMesh(mkGeo(new THREE.CylinderGeometry(0.315, 0.315, 0.08, 14)), accentMat, 0, 0.96, 0, body).scale.set(1.06, 1, 0.76);
  addMesh(mkGeo(new THREE.BoxGeometry(0.12, 0.09, 0.05)), mkMat("#e3bc45", 0.3, 0.65), 0, 0.96, 0.23, body);

  // Tapis sash / kain samping
  if (look.sash) {
    const sash = new THREE.Mesh(mkGeo(new THREE.CylinderGeometry(0.31, 0.35, 0.44, 16, 1, true)), tapisMat);
    sash.position.set(0, 0.78, 0);
    sash.scale.set(1.05, 1, 0.8);
    sash.castShadow = true;
    body.add(sash);
  }

  // Diagonal selendang strip for women/guides
  if (look.isFemale || look.headgear === "siger") {
    const strap = new THREE.Mesh(mkGeo(new THREE.BoxGeometry(0.1, 0.68, 0.045)), accentMat);
    strap.position.set(0.02, 1.27, 0.22);
    strap.rotation.z = 0.55;
    strap.castShadow = true;
    body.add(strap);
  }

  // Neck
  addMesh(mkGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.16, 10)), skinMat, 0, 1.62, 0, body);

  // Head group with painted face
  head.position.set(0, 1.88, 0);
  const faceTex = createFaceTexture(look.skin, Boolean(look.isFemale), look.hair);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.55 });
  ownedMats.push(faceMat);
  const headSphere = new THREE.Mesh(mkGeo(new THREE.SphereGeometry(0.255, 22, 18)), faceMat);
  // Rotate so front of UV faces +Z
  headSphere.rotation.y = -Math.PI / 2;
  headSphere.castShadow = true;
  head.add(headSphere);

  // Sculpted 3D nose + ears
  const nose = addMesh(mkGeo(new THREE.ConeGeometry(0.032, 0.075, 6)), skinMat, 0, -0.025, 0.245, head);
  nose.rotation.x = Math.PI * 0.42;
  for (const sx of [-1, 1]) {
    addMesh(mkGeo(new THREE.SphereGeometry(0.052, 8, 8)), skinMat, sx * 0.248, -0.01, 0, head).scale.set(0.45, 0.85, 0.65);
  }

  // Hair & Headgear
  if (look.headgear === "hijab") {
    const hood = addMesh(mkGeo(new THREE.SphereGeometry(0.278, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.68)), mkMat(look.accent, 0.72), 0, 0.03, -0.03, head);
    hood.rotation.x = -0.22;
    addMesh(mkGeo(new THREE.CylinderGeometry(0.18, 0.28, 0.26, 16)), mkMat(look.accent, 0.72), 0, -0.22, -0.02, head);
    // Thin gold inner headband
    addMesh(mkGeo(new THREE.TorusGeometry(0.21, 0.015, 6, 18, Math.PI)), mkMat("#d4af37", 0.35, 0.6), 0, 0.14, 0.09, head).rotation.x = -0.3;
  } else {
    // Hair cap
    const cap = addMesh(mkGeo(new THREE.SphereGeometry(0.266, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54)), hairMat, 0, 0.035, -0.015, head);
    cap.rotation.x = -0.18;

    if (look.headgear === "peci") {
      const peciMat = mkMat("#1a1514", 0.65);
      addMesh(mkGeo(new THREE.CylinderGeometry(0.21, 0.235, 0.18, 18)), peciMat, 0, 0.23, -0.01, head).scale.set(1, 1, 1.06);
      // Gold tapis rim around peci
      addMesh(mkGeo(new THREE.TorusGeometry(0.228, 0.014, 6, 20)), mkMat("#d4af37", 0.3, 0.65), 0, 0.155, -0.01, head).rotation.x = Math.PI / 2;
    } else if (look.headgear === "siger") {
      const goldMat = mkMat("#e3bc45", 0.28, 0.72);
      const band = addMesh(mkGeo(new THREE.CylinderGeometry(0.245, 0.235, 0.07, 18)), goldMat, 0, 0.16, 0.02, head);
      band.rotation.x = -0.08;
      // 7 mini golden cusps curving across the forehead
      for (let i = -3; i <= 3; i++) {
        const h = 0.21 - Math.abs(i) * 0.038;
        const spire = addMesh(mkGeo(new THREE.ConeGeometry(0.036, h, 4)), goldMat, i * 0.068, 0.22 + h * 0.32, 0.14 - Math.abs(i) * 0.025, head);
        spire.rotation.z = -i * 0.12;
      }
    } else if (look.headgear === "sanggul") {
      addMesh(mkGeo(new THREE.SphereGeometry(0.115, 12, 10)), hairMat, 0, 0.04, -0.26, head);
      addMesh(mkGeo(new THREE.TorusGeometry(0.09, 0.015, 6, 14)), mkMat("#d4af37", 0.32, 0.6), 0, 0.08, -0.24, head);
    } else if (look.headgear === "ikat") {
      const band = addMesh(mkGeo(new THREE.TorusGeometry(0.245, 0.028, 8, 20)), tapisMat, 0, 0.135, 0, head);
      band.rotation.x = Math.PI / 2 - 0.12;
    }
  }

  // Limbs: [leftLeg, rightLeg, leftArm, rightArm]
  const makeLeg = (sx: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(sx * 0.13, 0.78, 0);
    // Thigh + calf
    addMesh(mkGeo(new THREE.CylinderGeometry(0.1, 0.082, 0.68, 10)), bottomMat, 0, -0.34, 0, pivot);
    // Shoe/sandal
    const shoe = addMesh(mkGeo(new THREE.BoxGeometry(0.135, 0.09, 0.23)), shoeMat, 0, -0.72, 0.045, pivot);
    shoe.castShadow = true;
    body.add(pivot);
    return pivot;
  };

  const makeArm = (sx: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(sx * 0.34, 1.48, 0);
    // Shoulder cap
    addMesh(mkGeo(new THREE.SphereGeometry(0.088, 10, 10)), shirtMat, 0, 0, 0, pivot);
    // Sleeve
    addMesh(mkGeo(new THREE.CylinderGeometry(0.078, 0.064, 0.48, 10)), shirtMat, 0, -0.25, 0, pivot);
    // Cuff trim
    addMesh(mkGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 10)), accentMat, 0, -0.49, 0, pivot);
    // Hand
    addMesh(mkGeo(new THREE.SphereGeometry(0.062, 10, 8)), skinMat, 0, -0.56, 0, pivot);
    body.add(pivot);
    return pivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Optional handheld prop on left or right hand
  if (look.prop === "scroll") {
    const scroll = addMesh(mkGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.32, 8)), mkMat("#ede3cc", 0.7), 0, -0.58, 0.1, leftArm);
    scroll.rotation.x = Math.PI / 2;
    addMesh(mkGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.05, 8)), mkMat("#5a161d"), 0, -0.58, 0.1, leftArm).rotation.x = Math.PI / 2;
  } else if (look.prop === "lantern") {
    addMesh(mkGeo(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 6)), mkMat("#e3bc45", 0.3, 0.6), 0, -0.72, 0.06, leftArm);
    const bulb = new THREE.Mesh(mkGeo(new THREE.SphereGeometry(0.055, 8, 8)), new THREE.MeshBasicMaterial({ color: "#ffe596" }));
    bulb.position.set(0, -0.72, 0.06);
    leftArm.add(bulb);
  }

  if (look.scale && look.scale !== 1) {
    g.scale.setScalar(look.scale);
  }

  return {
    g,
    body,
    head,
    limbs: [leftLeg, rightLeg, leftArm, rightArm],
    dispose() {
      ownedGeos.forEach((geo) => geo.dispose());
      ownedMats.forEach((mat) => mat.dispose());
    },
  };
}
