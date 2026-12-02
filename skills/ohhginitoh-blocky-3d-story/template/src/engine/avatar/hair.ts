// Hair and hats: smooth stylized Roblox-inspired meshes sitting on the head (radius 0.6, height 1.2, origin at chin).
import * as THREE from "three";

export type HairStyle = "sidePart" | "bob" | "long" | "ponytail" | "tufts" | "bun" | "curly" | "spikyTop" | "animeSpiky" | "fluffyWolf" | "bald" | "beanie" | "rainHat";

const cap = (r: number, h: number, seg = 20) => {
  const g = new THREE.SphereGeometry(r, seg, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
  g.scale(1, h / r, 1);
  return g;
};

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

const shadeColor = (hex: string, factor: number) => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(factor);
  return c;
};

/** Procedural Roblox UGC hair-fiber texture: soft matte-velvet strands + subtle dark edge AO + refined highlight! */
const hairTexCache = new Map<string, THREE.CanvasTexture>();
const makeHairTexture = (baseHex: string, highlightHex?: string) => {
  const key = `v2|${baseHex}|${highlightHex ?? ""}`;
  const cached = hairTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;

  const base = new THREE.Color(baseHex);
  const rootCol = base.clone().multiplyScalar(0.72);
  const midCol = base.clone().multiplyScalar(1.06);
  const tipCol = highlightHex
    ? base.clone().lerp(new THREE.Color(highlightHex), 0.55)
    : base.clone().multiplyScalar(1.16);
  const sheenCol = base.clone().multiplyScalar(1.38).add(new THREE.Color(0.05, 0.06, 0.08));

  // Smooth vertical gradient: deep root -> rich natural base -> subtle tip
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, `#${rootCol.getHexString()}`);
  grad.addColorStop(0.24, `#${midCol.getHexString()}`);
  grad.addColorStop(0.74, `#${midCol.getHexString()}`);
  grad.addColorStop(1.0, `#${tipCol.getHexString()}`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 512);

  // Fine, subtle hair-fiber strokes (never harsh zebra stripes!)
  let seed = 4242;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 48; i++) {
    const x = rnd() * 256;
    const w = 2 + rnd() * 6;
    const bright = rnd() > 0.5;
    g.fillStyle = bright
      ? `rgba(${Math.min(255, Math.round(sheenCol.r * 255))}, ${Math.min(255, Math.round(sheenCol.g * 255))}, ${Math.min(255, Math.round(sheenCol.b * 255))}, ${0.08 + rnd() * 0.11})`
      : `rgba(4, 6, 10, ${0.12 + rnd() * 0.14})`;
    g.fillRect(x, 0, w, 512);
  }

  // Soft anime halo sheen (subtle velvet gloss, NOT metallic silver!)
  const sheen = g.createLinearGradient(0, 120, 0, 250);
  sheen.addColorStop(0.0, "rgba(255,255,255,0)");
  sheen.addColorStop(0.5, `rgba(${Math.min(255, Math.round(sheenCol.r * 255))}, ${Math.min(255, Math.round(sheenCol.g * 255))}, ${Math.min(255, Math.round(sheenCol.b * 255))}, 0.22)`);
  sheen.addColorStop(1.0, "rgba(255,255,255,0)");
  g.fillStyle = sheen;
  g.fillRect(0, 120, 256, 130);

  // Subtle ambient-occlusion seam along clump edges so overlapping clumps read crisply
  const edge = g.createLinearGradient(0, 0, 256, 0);
  edge.addColorStop(0.0, "rgba(0, 0, 0, 0.34)");
  edge.addColorStop(0.16, "rgba(0, 0, 0, 0.0)");
  edge.addColorStop(0.84, "rgba(0, 0, 0, 0.0)");
  edge.addColorStop(1.0, "rgba(0, 0, 0, 0.34)");
  g.fillStyle = edge;
  g.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  hairTexCache.set(key, tex);
  return tex;
};

/** Flat-curved sculpted anime hair leaf/feather (thin matte layered fluff — exact Roblox messy-fluffy UGC look, ZERO shiny sausages!) */
const FEATHER_PROFILE: [number, number][] = [
  [1.0,   0.0],
  [0.52,  0.42],
  [0.0,   0.64],
  [-0.52, 0.42],
  [-1.0,  0.0],
  [-0.45, -0.22],
  [0.0,   -0.28],
  [0.45,  -0.22],
];

const makeHairFeather = (
  pts: [number, number, number][],
  width: number,
  thick: number,
  segs = 10,
  twist = 0,
) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const headCenter = new THREE.Vector3(0, 0.85, -0.04);
  const ring = FEATHER_PROFILE.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  let prevB = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const p = curve.getPointAt(u);
    const T = curve.getTangentAt(u).normalize();
    const out = p.clone().sub(headCenter);
    if (out.lengthSq() < 0.001) out.set(0, 1, 0);
    out.normalize();

    let B = new THREE.Vector3().crossVectors(T, out);
    if (B.lengthSq() < 0.0004) B = prevB.clone();
    else {
      B.normalize();
      if (i > 0 && B.dot(prevB) < 0) B.negate();
    }
    prevB = B.clone();
    const N = new THREE.Vector3().crossVectors(B, T).normalize();

    const tw = twist * u;
    const cTw = Math.cos(tw), sTw = Math.sin(tw);
    const Bt = B.clone().multiplyScalar(cTw).addScaledVector(N, sTw);
    const Nt = N.clone().multiplyScalar(cTw).addScaledVector(B, -sTw);

    // Wide plush feather base tapering cleanly to a crisp pointed anime tip!
    const profile = u < 0.25
      ? 0.86 + Math.sin((u / 0.25) * (Math.PI / 2)) * 0.16
      : Math.pow(Math.max(0, 1 - (u - 0.25) / 0.75), 0.82);
    const rx = Math.max(0.002, width * 0.5 * profile);
    const ry = Math.max(0.002, thick * 0.5 * profile);

    for (let j = 0; j < ring; j++) {
      const [px, py] = FEATHER_PROFILE[j];
      positions.push(
        p.x + Bt.x * (px * rx) + Nt.x * (py * ry),
        p.y + Bt.y * (px * rx) + Nt.y * (py * ry),
        p.z + Bt.z * (px * rx) + Nt.z * (py * ry),
      );
      uvs.push(j / (ring - 1), u);
    }
  }

  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < ring; j++) {
      const j2 = (j + 1) % ring;
      const a = i * ring + j;
      const b = i * ring + j2;
      const c = (i + 1) * ring + j;
      const d = (i + 1) * ring + j2;
      indices.push(a, c, d, a, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
};

export const buildHair = (style: HairStyle, color: string, highlight?: string) => {
  const grp = new THREE.Group();
  if (style === "bald") return grp;

  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.44, metalness: 0.08 });
  const darkMat = new THREE.MeshStandardMaterial({ color: shadeColor(color, 0.76), roughness: 0.52, metalness: 0.05 });
  const lightMat = new THREE.MeshStandardMaterial({ color: highlight ? new THREE.Color(highlight) : shadeColor(color, 1.28), roughness: 0.36, metalness: 0.12 });

  const R = 0.665;
  const sphere = new THREE.SphereGeometry(1, 16, 12);
  const capsule = new THREE.CapsuleGeometry(0.16, 0.34, 6, 12);
  const backShell = new THREE.CylinderGeometry(R * 0.99, R * 1.03, 0.58, 20, 1, false, Math.PI * 0.62, Math.PI * 0.76);

  switch (style) {
    case "animeSpiky": {
      // EXACT USER REFERENCE: BIG FLUFFY MATTE-VELVET MESSY BLACK ANIME HAIR!
      // Matte non-plastic finish (roughness 0.88, metalness 0), full ruffled fluffy cloud silhouette, dense sawtooth V-bangs, crisp outward fluffy side kicks, and signature curved top ahoge!
      const baseC = new THREE.Color(color);
      const mDeep = new THREE.MeshStandardMaterial({ color: baseC.clone().multiplyScalar(0.76), roughness: 0.92, metalness: 0.0, side: THREE.DoubleSide });
      const mMid = new THREE.MeshStandardMaterial({ color: baseC, roughness: 0.88, metalness: 0.0, side: THREE.DoubleSide });
      const mTop = new THREE.MeshStandardMaterial({
        color: highlight ? baseC.clone().lerp(new THREE.Color(highlight), 0.28) : baseC.clone().multiplyScalar(1.22),
        roughness: 0.84,
        metalness: 0.0,
        side: THREE.DoubleSide,
      });

      // Solid fluffy inner matte cushion tucked safely behind the forehead face plane (z front <= 0.56 so ONLY crisp jagged V-bangs touch the forehead!)
      add(grp, new THREE.SphereGeometry(0.72, 24, 16), mDeep, [0, 1.20, -0.14], [0, 0, 0], [1.08, 0.66, 0.94]);
      add(grp, new THREE.CylinderGeometry(0.70, 0.68, 0.64, 22, 1, false, Math.PI * 0.60, Math.PI * 0.80), mDeep, [0, 0.68, -0.06]);

      const tuft = (pts: [number, number, number][], w: number, t: number, tone: 0 | 1 | 2 = 1, twist = 0) => {
        const m = tone === 0 ? mDeep : tone === 2 ? mTop : mMid;
        add(grp, makeHairFeather(pts, w, t, 10, twist), m, [0, 0, 0]);
      };

      // 1. DENSE SAWTOOTH LAYERED FRONT BANGS (11 tightly overlapping flat-tapered anime leaves right over clean forehead skin!)
      // Center-right slightly longer key bang dipping subtly toward eye bridge (just like reference!)
      tuft([[0.04,  1.42, 0.24], [0.06,  1.22, 0.64], [0.08,  0.96, 0.71], [0.04,  0.70, 0.64]], 0.34, 0.16, 2, 0.06);
      // Center-left sharp bang curving gently inward-right
      tuft([[-0.12, 1.42, 0.24], [-0.14, 1.22, 0.64], [-0.12, 0.98, 0.71], [-0.06, 0.75, 0.65]], 0.34, 0.16, 1, -0.06);
      // Right-mid bang sweeping gently right
      tuft([[0.18,  1.42, 0.22], [0.24,  1.22, 0.62], [0.28,  0.98, 0.67], [0.24,  0.76, 0.61]], 0.34, 0.16, 1, 0.10);
      // Left-mid bang sweeping gently left
      tuft([[-0.24, 1.42, 0.22], [-0.30, 1.20, 0.60], [-0.34, 0.98, 0.65], [-0.28, 0.76, 0.60]], 0.34, 0.16, 2, -0.10);
      // Outer-right brow bang
      tuft([[0.28,  1.40, 0.16], [0.42,  1.18, 0.54], [0.48,  0.94, 0.57], [0.42,  0.70, 0.51]], 0.36, 0.17, 2, 0.14);
      // Outer-left brow bang
      tuft([[-0.32, 1.40, 0.16], [-0.46, 1.18, 0.54], [-0.52, 0.94, 0.57], [-0.46, 0.70, 0.51]], 0.36, 0.17, 1, -0.14);
      // Temple-edge cheek-framing bangs (left & right)
      tuft([[-0.38, 1.36, 0.10], [-0.62, 1.12, 0.42], [-0.70, 0.84, 0.44], [-0.62, 0.54, 0.38]], 0.32, 0.16, 0, -0.14);
      tuft([[0.36,  1.36, 0.10], [0.60,  1.12, 0.42], [0.68,  0.84, 0.44], [0.60,  0.54, 0.38]], 0.32, 0.16, 0, 0.14);
      // Upper-forehead overlapping messy second tier (gives lush ruffled fluffy volume!)
      tuft([[-0.06, 1.48, 0.24], [0.02,  1.32, 0.66], [0.14,  1.10, 0.77], [0.22,  0.90, 0.72]], 0.32, 0.15, 2, 0.10);
      tuft([[-0.14, 1.48, 0.22], [-0.28, 1.32, 0.64], [-0.40, 1.10, 0.73], [-0.44, 0.88, 0.66]], 0.32, 0.15, 1, -0.10);
      tuft([[0.12,  1.48, 0.20], [0.36,  1.30, 0.58], [0.52,  1.08, 0.64], [0.58,  0.86, 0.56]], 0.32, 0.15, 2, 0.12);

      // 2. WIDE FLUFFY RUFFLED SIDE FEATHERS (signature wide soft messy outline with short crisp outward kicks — exact reference silhouette!)
      for (const sx of [-1, 1]) {
        // Upper-corner wide fluffy kick (iconic flared upper-left & upper-right peaks in reference!)
        tuft([[sx * 0.16, 1.50, 0.02], [sx * 0.52, 1.50, 0.08], [sx * 0.84, 1.38, 0.06], [sx * 1.06, 1.24, 0.02]], 0.42, 0.20, 2, sx * 0.10);
        // Upper-mid fluffy side layer puffing wide
        tuft([[sx * 0.24, 1.44, 0.08], [sx * 0.66, 1.32, 0.14], [sx * 0.94, 1.10, 0.14], [sx * 1.08, 0.90, 0.08]], 0.42, 0.20, 1, sx * 0.12);
        // Mid-lower side ruffled feather curving softly past the cheek with short crisp kick
        tuft([[sx * 0.32, 1.34, 0.04], [sx * 0.76, 1.14, 0.08], [sx * 0.96, 0.84, 0.08], [sx * 0.98, 0.60, 0.04]], 0.40, 0.19, 2, sx * 0.08);
        // Lower cheek/ear framing short pointed tuft (tapers neatly near jawline — NOT long wet noodles!)
        tuft([[sx * 0.36, 1.22, 0.14], [sx * 0.74, 0.98, 0.18], [sx * 0.82, 0.70, 0.16], [sx * 0.72, 0.46, 0.14]], 0.34, 0.16, 0, sx * -0.10);
        // Rear-side fluffy volume plume filling silhouette behind temples
        tuft([[sx * 0.26, 1.42, -0.16], [sx * 0.70, 1.26, -0.22], [sx * 0.96, 0.98, -0.24], [sx * 1.06, 0.74, -0.24]], 0.42, 0.20, 1, sx * 0.10);
        tuft([[sx * 0.30, 1.20, -0.26], [sx * 0.72, 0.94, -0.28], [sx * 0.88, 0.64, -0.26], [sx * 0.84, 0.38, -0.20]], 0.38, 0.18, 0, sx * 0.06);
      }

      // 3. TALL FLUFFY LAYERED CROWN + SIGNATURE CURVED TOP AHOGE COWLICK (exact match to user's reference!)
      // Shingled crown feathers building a lush, soft, rounded-messy top mass (ZERO holes or flat gaps!)
      tuft([[0.0,  1.42, -0.04], [0.22, 1.62, 0.16], [0.54, 1.54, 0.26], [0.78, 1.28, 0.26]], 0.48, 0.22, 2, 0.08);
      tuft([[0.0,  1.42, -0.04], [-0.24, 1.62, 0.16], [-0.56, 1.54, 0.26], [-0.80, 1.28, 0.26]], 0.48, 0.22, 1, -0.08);
      tuft([[0.0,  1.44, -0.10], [0.26, 1.66, -0.06], [0.62, 1.54, -0.08], [0.88, 1.22, -0.12]], 0.50, 0.22, 1, 0.06);
      tuft([[0.0,  1.44, -0.10], [-0.26, 1.66, -0.06], [-0.62, 1.54, -0.08], [-0.88, 1.22, -0.12]], 0.50, 0.22, 2, -0.06);
      tuft([[0.0,  1.46, -0.16], [0.06, 1.66, -0.22], [0.34, 1.54, -0.44], [0.60, 1.22, -0.60]], 0.52, 0.22, 1, 0.04);
      tuft([[0.0,  1.46, -0.16], [-0.10, 1.66, -0.22], [-0.38, 1.52, -0.44], [-0.62, 1.20, -0.60]], 0.52, 0.22, 0, -0.04);
      // Iconic upper-left crown cowlick tuft flaring gently sideways-up (matching top-left peak in reference!)
      tuft([[-0.08, 1.50, -0.02], [-0.32, 1.68, 0.04], [-0.62, 1.66, 0.02], [-0.84, 1.54, -0.02]], 0.34, 0.16, 2, -0.08);
      // THE SIGNATURE CURVED TOP-CENTER AHOGE COWLICK (curves gracefully upward & slightly left, just like reference!)
      tuft([[0.02, 1.52, 0.04], [0.08, 1.70, 0.05], [0.00, 1.84, 0.03], [-0.18, 1.88, 0.00]], 0.22, 0.13, 2, 0.05);

      // 4. FULL FLUFFY SHINGLED BACK LAYERS (cohesive & fluffy from every camera angle!)
      for (let i = -3; i <= 3; i++) {
        const ang = i * 0.32;
        const s = Math.sin(ang), c = -Math.cos(ang);
        tuft(
          [[s * 0.22, 1.44, c * 0.22], [s * 0.72, 1.28, c * 0.72], [s * 0.90, 0.90, c * 0.90], [s * 0.88, 0.44, c * 0.86]],
          0.46,
          0.20,
          i % 2 === 0 ? 1 : 0,
        );
      }
      break;
    }

    case "fluffyWolf": {
      // Slightly longer parted matte-velvet fluffy wolf-cut (same soft matte finish, clean center-parted bangs!)
      const baseC = new THREE.Color(color);
      const mDeep = new THREE.MeshStandardMaterial({ color: baseC.clone().multiplyScalar(0.76), roughness: 0.92, metalness: 0.0, side: THREE.DoubleSide });
      const mMid = new THREE.MeshStandardMaterial({ color: baseC, roughness: 0.88, metalness: 0.0, side: THREE.DoubleSide });
      const mTop = new THREE.MeshStandardMaterial({
        color: highlight ? baseC.clone().lerp(new THREE.Color(highlight), 0.28) : baseC.clone().multiplyScalar(1.22),
        roughness: 0.84,
        metalness: 0.0,
        side: THREE.DoubleSide,
      });

      add(grp, new THREE.SphereGeometry(0.74, 24, 16), mDeep, [0, 1.12, -0.06], [0, 0, 0], [1.14, 0.76, 1.04]);
      add(grp, new THREE.CylinderGeometry(0.72, 0.74, 0.72, 22, 1, false, Math.PI * 0.58, Math.PI * 0.84), mDeep, [0, 0.62, -0.06]);

      const tuft = (pts: [number, number, number][], w: number, t: number, tone: 0 | 1 | 2 = 1, twist = 0) => {
        const m = tone === 0 ? mDeep : tone === 2 ? mTop : mMid;
        add(grp, makeHairFeather(pts, w, t, 10, twist), m, [0, 0, 0]);
      };

      for (const sx of [-1, 1]) {
        tuft([[sx * 0.06, 1.44, 0.22], [sx * 0.22, 1.28, 0.62], [sx * 0.36, 1.00, 0.70], [sx * 0.42, 0.68, 0.60]], 0.36, 0.17, 2, sx * 0.14);
        tuft([[sx * 0.14, 1.42, 0.18], [sx * 0.44, 1.22, 0.54], [sx * 0.60, 0.92, 0.58], [sx * 0.58, 0.56, 0.48]], 0.36, 0.17, 1, sx * 0.14);
        tuft([[sx * 0.16, 1.50, 0.02], [sx * 0.54, 1.50, 0.08], [sx * 0.86, 1.36, 0.06], [sx * 1.06, 1.18, 0.02]], 0.44, 0.20, 2, sx * 0.10);
        tuft([[sx * 0.26, 1.42, 0.06], [sx * 0.70, 1.28, 0.12], [sx * 0.96, 1.00, 0.12], [sx * 1.06, 0.72, 0.06]], 0.42, 0.20, 1, sx * 0.10);
        tuft([[sx * 0.32, 1.26, -0.14], [sx * 0.76, 1.02, -0.18], [sx * 0.94, 0.66, -0.18], [sx * 0.98, 0.30, -0.12]], 0.40, 0.19, 0, sx * 0.10);
        tuft([[0.0, 1.44, -0.06], [sx * 0.26, 1.64, 0.08], [sx * 0.60, 1.54, 0.10], [sx * 0.86, 1.24, 0.08]], 0.50, 0.22, 2, sx * 0.08);
      }
      tuft([[0.02, 1.52, 0.04], [0.08, 1.70, 0.05], [0.00, 1.84, 0.03], [-0.18, 1.88, 0.00]], 0.22, 0.13, 2, 0.05);
      for (let i = -3; i <= 3; i++) {
        const ang = i * 0.32;
        const s = Math.sin(ang), c = -Math.cos(ang);
        tuft(
          [[s * 0.22, 1.44, c * 0.22], [s * 0.72, 1.26, c * 0.72], [s * 0.92, 0.84, c * 0.92], [s * 0.94, 0.28, c * 0.88]],
          0.46,
          0.20,
          i % 2 === 0 ? 1 : 0,
        );
      }
      break;
    }

    case "sidePart": {
      // Sleek stylized Roblox protagonist swept hair with layered bangs & tapered sides
      add(grp, cap(R + 0.03, 0.52, 22), mat, [0, 0.84, -0.02], [-0.14, 0, -0.06], [1.02, 1, 1.04]);
      add(grp, backShell, darkMat, [0, 0.58, -0.02]);
      // Layered swept bangs curving across upper forehead (kept high above eyes!)
      add(grp, sphere, lightMat, [-0.18, 1.08, 0.36], [0.22, 0.25, -0.35], [0.46, 0.22, 0.34]);
      add(grp, sphere, mat, [0.24, 1.05, 0.38], [0.25, -0.22, 0.32], [0.42, 0.20, 0.30]);
      add(grp, sphere, mat, [0.02, 1.18, 0.14], [0.1, 0, -0.15], [0.54, 0.22, 0.44]);
      // Soft tapered side locks framing ears
      for (const sx of [-1, 1]) {
        add(grp, capsule, darkMat, [sx * 0.60, 0.66, 0.02], [0.12, 0, sx * -0.1], [0.65, 0.95, 1.1]);
        add(grp, capsule, mat, [sx * 0.56, 0.78, 0.22], [0.25, 0, sx * -0.15], [0.55, 0.62, 0.72]);
      }
      break;
    }

    case "spikyTop": {
      // Stylized volumetric swept-up hair (smooth sculpted locks, NOT pointy cones)
      add(grp, cap(R + 0.02, 0.48, 22), mat, [0, 0.85, -0.02], [-0.1, 0, 0], [1.02, 1, 1.03]);
      add(grp, backShell, darkMat, [0, 0.58, -0.02]);
      // Sculpted layered top locks swept upward & slightly right
      const locks: [number, number, number, number, number, number, number, number, number][] = [
        [-0.24, 1.16, 0.26, -0.45, 0.2, -0.35, 0.24, 0.36, 0.26],
        [0.0,   1.22, 0.24, -0.50, 0.0, -0.18, 0.26, 0.42, 0.28],
        [0.26,  1.15, 0.25, -0.42, -0.2, 0.28, 0.24, 0.36, 0.26],
        [-0.36, 1.04, 0.05, -0.20, 0.3, -0.48, 0.22, 0.30, 0.26],
        [0.36,  1.04, 0.05, -0.20, -0.3, 0.48, 0.22, 0.30, 0.26],
        [0.0,   1.18, -0.18, -0.65, 0, 0,      0.34, 0.32, 0.34],
      ];
      locks.forEach(([x, y, z, rx, ry, rz, sx, sy, sz], idx) => {
        add(grp, sphere, idx % 2 === 0 ? lightMat : mat, [x, y, z], [rx, ry, rz], [sx, sy, sz]);
      });
      // Clean tapered sides
      for (const sx of [-1, 1]) {
        add(grp, capsule, darkMat, [sx * 0.59, 0.68, 0.0], [0.08, 0, sx * -0.08], [0.6, 0.9, 1.05]);
      }
      break;
    }

    case "tufts": {
      // Soft neat brushed-back hair (great for older/gentleman characters like Kakek)
      add(grp, cap(R + 0.02, 0.44, 22), mat, [0, 0.87, -0.04], [-0.12, 0, 0]);
      add(grp, backShell, darkMat, [0, 0.58, -0.02]);
      // Soft swept-back wave along crown & temples
      add(grp, sphere, lightMat, [0, 1.13, 0.16], [-0.25, 0, 0], [0.58, 0.22, 0.42]);
      add(grp, sphere, mat, [-0.30, 1.02, 0.20], [0, 0.3, -0.25], [0.32, 0.18, 0.30]);
      add(grp, sphere, mat, [0.30, 1.02, 0.20], [0, -0.3, 0.25], [0.32, 0.18, 0.30]);
      for (const sx of [-1, 1]) {
        add(grp, capsule, darkMat, [sx * 0.60, 0.66, -0.02], [0.05, 0, sx * -0.06], [0.62, 0.85, 1.0]);
      }
      break;
    }

    case "bob": {
      // Smooth rounded stylish bob with curved side curtains and soft fringe
      add(grp, cap(R + 0.04, 0.48, 22), mat, [0, 0.86, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.04, R + 0.09, 0.95, 22, 1, false, Math.PI * 0.55, Math.PI * 0.9), darkMat, [0, 0.42, -0.02]);
      for (const sx of [-1, 1]) {
        add(grp, capsule, mat, [sx * 0.62, 0.48, 0.08], [0.06, 0, sx * 0.06], [0.95, 1.55, 1.25]);
      }
      add(grp, sphere, lightMat, [0, 1.02, 0.42], [0.2, 0, 0], [0.56, 0.16, 0.24]);
      break;
    }

    case "long": {
      // Smooth layered long hair flowing down the back + one front shoulder lock
      add(grp, cap(R + 0.05, 0.50, 22), mat, [0, 0.86, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.05, R + 0.14, 1.65, 22, 1, false, Math.PI * 0.58, Math.PI * 0.84), darkMat, [0, 0.1, -0.06]);
      add(grp, capsule, mat, [0.62, 0.15, 0.18], [0.05, 0, 0.08], [1.0, 2.2, 1.0]);
      add(grp, capsule, darkMat, [-0.62, 0.42, 0.06], [0.05, 0, -0.05], [0.85, 1.5, 1.1]);
      add(grp, sphere, lightMat, [0.16, 1.04, 0.40], [0.18, -0.2, -0.2], [0.46, 0.18, 0.26]);
      break;
    }

    case "ponytail": {
      add(grp, cap(R + 0.03, 0.48, 22), mat, [0, 0.86, 0]);
      add(grp, backShell, darkMat, [0, 0.56, -0.02]);
      add(grp, new THREE.TorusGeometry(0.14, 0.045, 10, 18), lightMat, [0, 0.96, -0.66], [0.4, 0, 0]);
      add(grp, capsule, mat, [0, 0.46, -0.78], [0.22, 0, 0], [1.25, 2.0, 1.15]);
      add(grp, sphere, lightMat, [-0.18, 1.04, 0.36], [0.2, 0.25, -0.25], [0.40, 0.16, 0.24]);
      add(grp, sphere, mat, [0.18, 1.04, 0.36], [0.2, -0.25, 0.25], [0.40, 0.16, 0.24]);
      break;
    }

    case "bun": {
      // Elegant sleek high bun with soft parted framing bangs & gold hair ring
      add(grp, cap(R + 0.03, 0.48, 22), mat, [0, 0.86, -0.02]);
      add(grp, backShell, darkMat, [0, 0.58, -0.02]);
      // Soft parted front swoops
      add(grp, sphere, lightMat, [-0.24, 1.02, 0.38], [0.18, 0.32, -0.30], [0.36, 0.16, 0.26]);
      add(grp, sphere, lightMat, [0.24, 1.02, 0.38], [0.18, -0.32, 0.30], [0.36, 0.16, 0.26]);
      // Gold hairband + smooth round bun
      const goldBand = new THREE.MeshStandardMaterial({ color: "#f0c858", roughness: 0.35, metalness: 0.45 });
      add(grp, new THREE.TorusGeometry(0.22, 0.045, 10, 20), goldBand, [0, 1.32, -0.10], [Math.PI / 2, 0, 0]);
      add(grp, sphere, mat, [0, 1.48, -0.10], [0, 0, 0], [0.32, 0.28, 0.32]);
      break;
    }

    case "curly": {
      // Smooth fluffy rounded curls (clean stylized silhouette, NO jagged facets!)
      add(grp, cap(R + 0.02, 0.44, 20), darkMat, [0, 0.86, -0.02]);
      add(grp, backShell, darkMat, [0, 0.58, -0.02]);
      const puffs: [number, number, number, number][] = [
        [0,     1.22, 0.04, 0.30],
        [-0.30, 1.15, 0.20, 0.26],
        [0.30,  1.15, 0.20, 0.26],
        [0.0,   1.14, 0.30, 0.25],
        [-0.44, 1.00, 0.04, 0.26],
        [0.44,  1.00, 0.04, 0.26],
        [-0.36, 1.08, -0.24, 0.28],
        [0.36,  1.08, -0.24, 0.28],
        [0.0,   1.10, -0.34, 0.30],
        [-0.50, 0.78, -0.12, 0.23],
        [0.50,  0.78, -0.12, 0.23],
      ];
      puffs.forEach(([x, y, z, r], i) => {
        add(grp, sphere, i % 3 === 0 ? lightMat : mat, [x, y, z], [0, 0, 0], [r, r * 0.92, r]);
      });
      break;
    }

    case "rainHat": {
      add(grp, cap(R + 0.04, 0.58, 22), mat, [0, 0.86, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.42, R + 0.50, 0.09, 26), darkMat, [0, 0.88, -0.06], [-0.10, 0, 0]);
      break;
    }

    case "beanie": {
      // Stylish knit beanie sitting cleanly ABOVE the eyes with ribbed cuff & top pom-pom
      add(grp, cap(R + 0.03, 0.56, 24), mat, [0, 0.88, -0.02], [-0.08, 0, 0]);
      // Folded cuff rim
      add(grp, new THREE.TorusGeometry(R + 0.015, 0.095, 12, 26), darkMat, [0, 0.90, -0.01], [Math.PI / 2 - 0.08, 0, 0], [1, 1, 1.25]);
      // Soft top pom-pom
      add(grp, sphere, lightMat, [0, 1.48, -0.07], [0, 0, 0], [0.16, 0.16, 0.16]);
      // Slight hair peeks underneath on the sides
      const peekHair = new THREE.MeshStandardMaterial({ color: "#5c3520", roughness: 0.72 });
      for (const sx of [-1, 1]) {
        add(grp, capsule, peekHair, [sx * 0.59, 0.68, -0.02], [0.06, 0, sx * -0.06], [0.55, 0.65, 0.85]);
      }
      break;
    }
  }
  return grp;
};
