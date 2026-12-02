// Stylized 3D Roblox UGC-inspired accessories attached cleanly to head, torso, or wrist.
import * as THREE from "three";

export type AccessoryId = "goggles" | "chain" | "glasses" | "scarf" | "collar" | "headphones" | "headphonesOn" | "wristCounter";

const add = (
  grp: THREE.Group,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  p: [number, number, number],
  rot: [number, number, number] = [0, 0, 0],
  s: [number, number, number] = [1, 1, 1],
) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p);
  m.rotation.set(...rot);
  m.scale.set(...s);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
};

/** Head-mounted accessories (origin at head chin, radius 0.6, height 1.2) */
export const buildHeadAccessories = (ids: AccessoryId[] = [], accent = "#38d9ff") => {
  const grp = new THREE.Group();
  const darkMetal = new THREE.MeshStandardMaterial({ color: "#1d222c", roughness: 0.35, metalness: 0.55 });
  const silver = new THREE.MeshStandardMaterial({ color: "#dce4ee", roughness: 0.25, metalness: 0.72 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.3, metalness: 0.35, emissive: new THREE.Color(accent), emissiveIntensity: 0.35 });

  if (ids.includes("goggles")) {
    // Sleek aviator/tech goggles resting cleanly IN FRONT of upper hair (zero hair clipping!)
    const gog = new THREE.Group();
    gog.position.set(0, 1.15, 0.58);
    gog.rotation.x = -0.22;
    // Headband strap wrapping cleanly around upper head
    add(grp, new THREE.TorusGeometry(0.69, 0.055, 10, 28), darkMetal, [0, 1.06, -0.02], [Math.PI / 2 - 0.14, 0, 0], [1.03, 1.06, 1.3]);
    // Reflective tinted lens canvas texture (clean white specular diagonal highlight!)
    const lc = document.createElement("canvas");
    lc.width = lc.height = 256;
    const lg = lc.getContext("2d")!;
    const rad = lg.createLinearGradient(0, 0, 256, 256);
    rad.addColorStop(0, "#3a4b63");
    rad.addColorStop(0.55, "#192232");
    rad.addColorStop(1, "#0d1320");
    lg.fillStyle = rad;
    lg.fillRect(0, 0, 256, 256);
    lg.fillStyle = "rgba(255,255,255,0.45)";
    lg.beginPath(); lg.moveTo(30, 0); lg.lineTo(110, 0); lg.lineTo(25, 150); lg.lineTo(0, 120); lg.closePath(); lg.fill();
    lg.fillStyle = "rgba(255,255,255,0.22)";
    lg.beginPath(); lg.moveTo(135, 0); lg.lineTo(165, 0); lg.lineTo(60, 195); lg.lineTo(38, 180); lg.closePath(); lg.fill();
    const lensTex = new THREE.CanvasTexture(lc);
    lensTex.colorSpace = THREE.SRGBColorSpace;
    const lensMat = new THREE.MeshStandardMaterial({ map: lensTex, roughness: 0.12, metalness: 0.25 });

    for (const sx of [-1, 1]) {
      const rx = sx * 0.255;
      // Outer metallic rim + inner bright trim ring
      add(gog, new THREE.CylinderGeometry(0.215, 0.225, 0.14, 24), darkMetal, [rx, 0, 0.04], [Math.PI / 2, 0, 0]);
      add(gog, new THREE.TorusGeometry(0.21, 0.028, 12, 24), silver, [rx, 0, 0.11], [0, 0, 0]);
      add(gog, new THREE.CircleGeometry(0.19, 24), lensMat, [rx, 0, 0.115]);
      // Tiny glowing cyan side accent dot
      add(gog, new THREE.SphereGeometry(0.032, 10, 8), accentMat, [sx * 0.48, 0, 0.0]);
    }
    // Bridge bar connecting the two lenses
    add(gog, new THREE.BoxGeometry(0.14, 0.06, 0.07), silver, [0, 0.02, 0.09]);
    grp.add(gog);
  }

  if (ids.includes("headphonesOn")) {
    // Sleek streetwear over-ear headphones worn ON THE HEAD (clean arch over hair + plush oval earcups + cyan glow ring!)
    const cushionMat = new THREE.MeshStandardMaterial({ color: "#12151c", roughness: 0.78 });
    // Sleek padded headband arching cleanly over the sculpted anime crown
    add(grp, new THREE.TorusGeometry(0.84, 0.068, 12, 32, Math.PI * 1.06), darkMetal, [0, 0.68, 0.02], [0, 0, -Math.PI * 0.03], [1.02, 1.08, 1.25]);
    add(grp, new THREE.TorusGeometry(0.85, 0.025, 8, 28, Math.PI * 0.75), accentMat, [0, 0.71, 0.02], [0, 0, Math.PI * 0.125], [1.02, 1.08, 1.0]);
    for (const sx of [-1, 1]) {
      // Metallic yoke slider
      add(grp, new THREE.BoxGeometry(0.06, 0.24, 0.09), silver, [sx * 0.82, 0.80, 0.02]);
      // Soft inner ear cushion
      add(grp, new THREE.CylinderGeometry(0.24, 0.24, 0.12, 22), cushionMat, [sx * 0.73, 0.56, 0.02], [0, 0, Math.PI / 2], [1.18, 1, 0.96]);
      // Outer matte-black headphone shell
      add(grp, new THREE.CylinderGeometry(0.22, 0.25, 0.16, 22), darkMetal, [sx * 0.83, 0.56, 0.02], [0, 0, Math.PI / 2], [1.15, 1, 0.95]);
      // Glowing cyan LED ring accent on outer earcup
      add(grp, new THREE.TorusGeometry(0.16, 0.024, 10, 22), accentMat, [sx * 0.92, 0.56, 0.02], [0, Math.PI / 2, 0], [0.95, 1.15, 1]);
      // Glossy center cap
      add(grp, new THREE.CylinderGeometry(0.11, 0.11, 0.04, 18), silver, [sx * 0.91, 0.56, 0.02], [0, 0, Math.PI / 2], [1.15, 1, 0.95]);
    }
  }

  if (ids.includes("glasses")) {
    const gl = new THREE.Group();
    gl.position.set(0, 0.65, 0.62);
    const glassMat = new THREE.MeshStandardMaterial({ color: "#b8dcff", transparent: true, opacity: 0.28, roughness: 0.1 });
    for (const sx of [-1, 1]) {
      add(gl, new THREE.TorusGeometry(0.175, 0.022, 10, 22), darkMetal, [sx * 0.215, 0, 0]);
      add(gl, new THREE.CircleGeometry(0.165, 22), glassMat, [sx * 0.215, 0, -0.005]);
    }
    add(gl, new THREE.BoxGeometry(0.10, 0.025, 0.025), darkMetal, [0, 0.02, 0]);
    grp.add(gl);
  }

  return grp;
};

/** Torso-mounted accessories (origin at character feet; torso top is y = 4.0, front z = 0.5) */
export const buildTorsoAccessories = (ids: AccessoryId[] = [], accent = "#38d9ff") => {
  const grp = new THREE.Group();
  const silver = new THREE.MeshStandardMaterial({ color: "#e4ebf4", roughness: 0.22, metalness: 0.82 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#1c202a", roughness: 0.45, metalness: 0.35 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.25, metalness: 0.2, emissive: new THREE.Color(accent), emissiveIntensity: 0.65 });

  if (ids.includes("chain")) {
    // Stylish 3D metallic chain draping across upper chest + crisp glowing geometric pendant
    const chainPts: [number, number, number][] = [
      [-0.44, 3.98, 0.48],
      [-0.37, 3.82, 0.54],
      [-0.28, 3.64, 0.56],
      [-0.17, 3.47, 0.57],
      [-0.06, 3.35, 0.58],
      [0.06,  3.35, 0.58],
      [0.17,  3.47, 0.57],
      [0.28,  3.64, 0.56],
      [0.37,  3.82, 0.54],
      [0.44,  3.98, 0.48],
    ];
    const linkGeo = new THREE.TorusGeometry(0.052, 0.017, 8, 14);
    chainPts.forEach((p, idx) => {
      add(grp, linkGeo, silver, p, [0.15, idx % 2 === 0 ? 0.35 : -0.35, 0]);
    });
    // Sleek octagonal/diamond pendant frame + glowing accent core
    add(grp, new THREE.BoxGeometry(0.26, 0.26, 0.06), darkMat, [0, 3.16, 0.58], [0, 0, Math.PI / 4]);
    add(grp, new THREE.BoxGeometry(0.17, 0.17, 0.075), accentMat, [0, 3.16, 0.59], [0, 0, Math.PI / 4]);
    add(grp, new THREE.TorusGeometry(0.055, 0.016, 8, 14), silver, [0, 3.32, 0.58]);
  }

  if (ids.includes("headphones")) {
    // Bold, sleek streetwear over-ear headphones resting cleanly AROUND THE NECK (clearly visible from front & 3/4!)
    const cushionMat = new THREE.MeshStandardMaterial({ color: "#10131a", roughness: 0.82 });
    const bandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, 3.86, 0.56),
      new THREE.Vector3(-0.68, 4.02, 0.24),
      new THREE.Vector3(-0.64, 4.12, -0.34),
      new THREE.Vector3(0.0,   4.15, -0.68),
      new THREE.Vector3(0.64,  4.12, -0.34),
      new THREE.Vector3(0.68,  4.02, 0.24),
      new THREE.Vector3(0.46,  3.86, 0.56),
    ]);
    add(grp, new THREE.TubeGeometry(bandCurve, 32, 0.068, 12, false), darkMat, [0, 0, 0]);

    // Subtle glowing accent line along the top-outer ridge of the neckband
    const trimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.52, 3.92, 0.52),
      new THREE.Vector3(-0.73, 4.06, 0.22),
      new THREE.Vector3(-0.68, 4.16, -0.34),
      new THREE.Vector3(0.0,   4.19, -0.72),
      new THREE.Vector3(0.68,  4.16, -0.34),
      new THREE.Vector3(0.73,  4.06, 0.22),
      new THREE.Vector3(0.52,  3.92, 0.52),
    ]);
    add(grp, new THREE.TubeGeometry(trimCurve, 28, 0.018, 8, false), accentMat, [0, 0, 0]);

    for (const sx of [-1, 1]) {
      // Metallic yoke hinge linking neckband down to earcup
      add(grp, new THREE.BoxGeometry(0.07, 0.18, 0.08), silver, [sx * 0.47, 3.84, 0.58], [0.12, sx * -0.45, sx * 0.14]);

      // Chunky tilted over-ear earcup resting cleanly in front of upper chest (z = 0.63 > torso front 0.50!)
      const cup = new THREE.Group();
      cup.position.set(sx * 0.44, 3.68, 0.63);
      cup.rotation.set(-0.08, sx * 0.56, sx * -0.18);
      // Soft plush ear cushion tucked toward chest/neck
      add(cup, new THREE.CylinderGeometry(0.22, 0.22, 0.10, 22), cushionMat, [0, 0, -0.04], [Math.PI / 2, 0, 0], [0.95, 1, 1.18]);
      // Sculpted matte-black outer headphone housing
      add(cup, new THREE.CylinderGeometry(0.20, 0.23, 0.14, 22), darkMat, [0, 0, 0.04], [Math.PI / 2, 0, 0], [0.94, 1, 1.16]);
      // Glowing cyan LED ring clearly visible from the front!
      add(cup, new THREE.TorusGeometry(0.145, 0.025, 10, 24), accentMat, [0, 0, 0.115], [0, 0, 0], [0.94, 1.16, 1]);
      // Glossy metallic center medallion
      add(cup, new THREE.CylinderGeometry(0.095, 0.095, 0.03, 18), silver, [0, 0, 0.11], [Math.PI / 2, 0, 0], [0.94, 1, 1.16]);
      grp.add(cup);
    }
  }

  if (ids.includes("collar")) {
    // Sleek low-profile 3D jacket collar framing ONLY the back & outer sides of the neck (chin & headphones 100% unobstructed!)
    const jacketMat = new THREE.MeshStandardMaterial({ color: "#151820", roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide });
    const collarTrim = new THREE.MeshStandardMaterial({ color: "#2c3548", roughness: 0.55, metalness: 0.12 });
    const collarGeo = new THREE.CylinderGeometry(0.86, 0.78, 0.24, 24, 1, true, Math.PI * 0.42, Math.PI * 1.16);
    add(grp, collarGeo, jacketMat, [0, 4.08, -0.06], [-0.10, 0, 0]);
    const rimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.76, 4.14, 0.14),
      new THREE.Vector3(-0.84, 4.18, -0.18),
      new THREE.Vector3(-0.62, 4.22, -0.62),
      new THREE.Vector3(0.0,   4.24, -0.82),
      new THREE.Vector3(0.62,  4.22, -0.62),
      new THREE.Vector3(0.84,  4.18, -0.18),
      new THREE.Vector3(0.76,  4.14, 0.14),
    ]);
    add(grp, new THREE.TubeGeometry(rimCurve, 26, 0.040, 10, false), collarTrim, [0, 0, 0]);
    add(grp, new THREE.BoxGeometry(1.36, 0.22, 0.38), jacketMat, [0, 3.96, -0.58], [0.22, 0, 0]);
  }

  if (ids.includes("scarf")) {
    const scarfMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.85 });
    add(grp, new THREE.TorusGeometry(0.62, 0.14, 12, 24), scarfMat, [0, 3.96, 0.02], [Math.PI / 2, 0, 0], [1.05, 1.0, 1.1]);
    add(grp, new THREE.BoxGeometry(0.28, 0.72, 0.12), scarfMat, [0.28, 3.55, 0.54], [0, 0, 0.08]);
  }

  return grp;
};

/** Wrist-mounted glowing digital counter (attached to shoulder group, arm center is (sx * 0.5, -1.35, 0)) */
export const buildWristCounter = (text = "100", color = "#ff384e") => {
  const grp = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: "#151820", roughness: 0.35, metalness: 0.4 });
  add(grp, new THREE.BoxGeometry(1.12, 0.44, 1.12), bodyMat, [0.5, -1.42, 0]);

  const c = document.createElement("canvas");
  c.width = 256; c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0e0a0e";
  g.fillRect(0, 0, 256, 128);
  g.strokeStyle = color;
  g.lineWidth = 10;
  g.strokeRect(8, 8, 240, 112);
  g.font = '900 72px "Poppins", "Arial Black", sans-serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.shadowColor = color;
  g.shadowBlur = 14;
  g.fillStyle = color;
  g.fillText(text, 128, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  add(grp, new THREE.PlaneGeometry(0.92, 0.36), screenMat, [0.5, -1.42, 0.57]);
  return grp;
};
