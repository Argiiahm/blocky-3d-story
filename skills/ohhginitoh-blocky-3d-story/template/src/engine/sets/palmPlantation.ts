// Full-3D living Indonesian Oil Palm Plantation & Floating Sky Cloud Market ("Pasar Sawit Di Atas Awan")
// 4 rich 3D zones:
//   - "valley"      : Sunlit red-dirt palm oil plantation, rows of segmented 3D oil palm trees with crimson/gold fruit bunches,
//                     Pos Timbang wooden shed, plantation pickup truck, and colossal Sky Palm piercing into high clouds.
//   - "backyard"    : Cozy village house backyard with terracotta roof, bamboo fence, watering can, and our mascot's
//                     skinny leaning backyard oil palm with pale hollow floating bunches.
//   - "cloudMarket" : Living Sky Market perched on a cumulus cloud deck atop giant palm fronds — 100-TON scale gate
//                     (green/red alert), striped trading stalls (TUKAR SAWIT / MOTOR TERBANG / WAJAN AJAIB), warm lanterns,
//                     optional dramatic deck tilt & snapped support frond over the distant valley below.
//   - "underCloud"  : Dramatic cliff-edge / underside cavity beneath the tilting cloud deck & cracked giant palm frond
//                     looking 500m down onto the twilight palm valley below.
import * as THREE from "three";
import { rng } from "../core/rng";

export interface PalmPlantationParams {
  zone?: "valley" | "backyard" | "cloudMarket" | "underCloud";
  night?: boolean;
  gateAlert?: boolean;
  tiltDeg?: number;
  brokenFrond?: boolean;
  seed?: number;
}

export const PALM_PLANTATION_DEFAULTS: PalmPlantationParams = {
  zone: "valley",
  night: false,
  gateAlert: false,
  tiltDeg: 0,
  brokenFrond: false,
  seed: 42,
};

const texCache = new Map<string, THREE.CanvasTexture>();
const cachedTex = (
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
  repeat?: [number, number],
) => {
  let t = texCache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    texCache.set(key, t);
  }
  return t;
};

/** Classic diamond-scaled oil palm trunk texture (pelepah scars) */
const makePalmTrunkTex = () =>
  cachedTex("palmTrunk", 256, 512, (g) => {
    g.fillStyle = "#5c4734";
    g.fillRect(0, 0, 256, 512);
    const rows = 16, cols = 6;
    const rh = 512 / rows, cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let k = -1; k <= cols; k++) {
        const cx = k * cw + off + cw * 0.5;
        const cy = r * rh + rh * 0.5;
        const shade = ((r * 13 + k * 7) % 5) * 6 - 12;
        g.fillStyle = `rgb(${112 + shade}, ${88 + Math.round(shade * 0.8)}, ${62 + Math.round(shade * 0.6)})`;
        g.beginPath();
        g.moveTo(cx, cy - rh * 0.48);
        g.lineTo(cx + cw * 0.46, cy);
        g.lineTo(cx, cy + rh * 0.48);
        g.lineTo(cx - cw * 0.46, cy);
        g.closePath();
        g.fill();
        g.strokeStyle = "#3a2b1f";
        g.lineWidth = 3;
        g.stroke();
        g.fillStyle = "rgba(255,235,205,0.14)";
        g.fillRect(cx - cw * 0.22, cy - rh * 0.16, cw * 0.44, 4);
      }
    }
  }, [1, 2.5]);

/** Red-brown Indonesian plantation dirt road + warm sunlit grass texture */
const makePlantationGroundTex = () =>
  cachedTex("palmGround", 512, 512, (g) => {
    g.fillStyle = "#5d9944";
    g.fillRect(0, 0, 512, 512);
    const rand = rng(109);
    for (let i = 0; i < 900; i++) {
      const x = rand() * 512, y = rand() * 512;
      g.fillStyle = rand() > 0.45 ? "#72b050" : "#4b8236";
      g.fillRect(x, y, 6 + rand() * 14, 3 + rand() * 6);
    }
    for (let i = 0; i < 240; i++) {
      const x = rand() * 512, y = rand() * 512;
      g.fillStyle = "rgba(155, 114, 68, 0.22)";
      g.fillRect(x, y, 10 + rand() * 18, 6 + rand() * 10);
    }
  }, [22, 22]);

const makeRedDirtTex = () =>
  cachedTex("redDirt", 512, 512, (g) => {
    g.fillStyle = "#b37448";
    g.fillRect(0, 0, 512, 512);
    const rand = rng(211);
    for (let i = 0; i < 700; i++) {
      g.fillStyle = rand() > 0.5 ? "#c9895b" : "#965c36";
      g.fillRect(rand() * 512, rand() * 512, 8 + rand() * 20, 4 + rand() * 12);
    }
    // Tire ruts
    g.fillStyle = "rgba(92, 52, 28, 0.25)";
    g.fillRect(110, 0, 52, 512);
    g.fillRect(350, 0, 52, 512);
  }, [1, 14]);

const makeSignTex = (label: string, bg: string, fg = "#ffffff", border = "#ffd34e", sub?: string) =>
  cachedTex(`palmSign_${label}_${bg}_${border}_${sub ?? ""}`, 512, 180, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 180);
    g.strokeStyle = border;
    g.lineWidth = 12;
    g.strokeRect(8, 8, 496, 164);
    g.fillStyle = fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (sub) {
      g.font = '900 54px "Poppins", "Arial Black", sans-serif';
      g.fillText(label, 256, 68);
      g.font = '800 34px "Poppins", Arial, sans-serif';
      g.fillStyle = border;
      g.fillText(sub, 256, 128);
    } else {
      g.font = '900 56px "Poppins", "Arial Black", sans-serif';
      g.fillText(label, 256, 92);
    }
  });

const makeAwningTex = (c1: string, c2 = "#fff8ec") =>
  cachedTex(`palmAwn_${c1}_${c2}`, 256, 256, (g) => {
    const n = 8, sw = 256 / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 === 0 ? c1 : c2;
      g.fillRect(i * sw, 0, sw + 1, 256);
    }
    const sh = g.createLinearGradient(0, 0, 0, 256);
    sh.addColorStop(0, "rgba(0,0,0,0.05)");
    sh.addColorStop(1, "rgba(0,0,0,0.18)");
    g.fillStyle = sh;
    g.fillRect(0, 0, 256, 256);
  });

const makeTileRoofTex = () =>
  cachedTex("palmTileRoof", 512, 512, (g) => {
    g.fillStyle = "#c9663c";
    g.fillRect(0, 0, 512, 512);
    const rows = 10, cols = 8, rh = 512 / rows, cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let k = -1; k <= cols; k++) {
        g.fillStyle = ((r + k) % 2 === 0) ? "#d17045" : "#ba5b34";
        g.fillRect(k * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
  }, [2, 2]);

/** Crisp serrated oil-palm frond leaflet texture (adds natural botanical micro-detail!) */
const makeFrondTex = (base = "#3a8f3e", rib = "#26632a", hi = "#68c754") =>
  cachedTex(`palmFrond_${base}`, 256, 256, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    // Central spine rib
    g.fillStyle = "#769c46";
    g.fillRect(0, 118, 256, 20);
    // Diagonal leaflet ribs & highlights
    for (let x = -256; x < 512; x += 14) {
      g.strokeStyle = rib;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, 128); g.lineTo(x + 68, 0);
      g.moveTo(x, 128); g.lineTo(x + 68, 256);
      g.stroke();
      g.strokeStyle = hi;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x + 4, 128); g.lineTo(x + 72, 0);
      g.moveTo(x + 4, 128); g.lineTo(x + 72, 256);
      g.stroke();
    }
  }, [2, 1]);

/** Handcrafted Sky-Market wooden plank boardwalk texture (dramatically boosts detail & Roblox craft!) */
const makeBoardwalkTex = (night: boolean) =>
  cachedTex(`cloudBoardwalk_${night ? "n" : "d"}`, 512, 512, (g) => {
    g.fillStyle = night ? "#6c5947" : "#c79e72";
    g.fillRect(0, 0, 512, 512);
    const rows = 12, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const shade = ((r * 7) % 5) * 6 - 12;
      g.fillStyle = night
        ? `rgb(${102 + shade}, ${84 + Math.round(shade * 0.8)}, ${68 + Math.round(shade * 0.6)})`
        : `rgb(${198 + shade}, ${156 + Math.round(shade * 0.8)}, ${112 + Math.round(shade * 0.6)})`;
      g.fillRect(0, r * rh + 2, 512, rh - 4);
      g.fillStyle = "rgba(35, 22, 12, 0.42)";
      g.fillRect(0, r * rh, 512, 3);
      // Plank vertical seams + nail dots
      const offset = (r % 3) * 168 + 64;
      for (let x = offset; x < 512; x += 256) {
        g.fillRect(x, r * rh, 3, rh);
        g.fillStyle = "rgba(40, 26, 16, 0.55)";
        g.fillRect(x - 10, r * rh + 10, 4, 4);
        g.fillRect(x + 8, r * rh + 10, 4, 4);
        g.fillRect(x - 10, r * rh + rh - 14, 4, 4);
        g.fillRect(x + 8, r * rh + rh - 14, 4, 4);
      }
    }
  }, [7, 7]);

function addBox(
  parent: THREE.Object3D,
  w: number, h: number, d: number,
  x: number, y: number, z: number,
  mat: THREE.Material,
  cast = true, receive = true,
) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

/** Build a 3D oil palm bunch (tandan buah sawit) — crimson-orange, gold, or pale hollow */
function makePalmBunch(kind: "red" | "gold" | "hollow", scale = 1): THREE.Group {
  const g = new THREE.Group();
  const baseColor = kind === "gold" ? "#f5b82e" : kind === "hollow" ? "#e6e0c3" : "#d9431e";
  const berryColor = kind === "gold" ? "#ffe066" : kind === "hollow" ? "#f5f2df" : "#ff6b2b";
  const coreMat = new THREE.MeshStandardMaterial({
    color: baseColor,
    roughness: kind === "gold" ? 0.32 : 0.72,
    metalness: kind === "gold" ? 0.45 : 0.0,
    emissive: kind === "hollow" ? new THREE.Color("#fff3c2") : new THREE.Color(0x000000),
    emissiveIntensity: kind === "hollow" ? 0.14 : 0,
  });
  const berryMat = new THREE.MeshStandardMaterial({
    color: berryColor,
    roughness: kind === "gold" ? 0.28 : 0.65,
    metalness: kind === "gold" ? 0.5 : 0.0,
  });
  const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65 * scale, 1), coreMat);
  core.scale.set(1.0, 1.25, 1.0);
  core.castShadow = true;
  g.add(core);
  // Protruding blocky fruitlets around the bunch
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.32 * scale, 0.36 * scale, 0.32 * scale), berryMat);
    b.position.set(Math.cos(a) * 0.52 * scale, ((i % 3) - 1) * 0.28 * scale, Math.sin(a) * 0.52 * scale);
    b.rotation.set(0.3 * i, a, 0.2);
    g.add(b);
  }
  return g;
}

/** Build a sculpted 3D Oil Palm Tree (pohon sawit) with segmented trunk, hanging bunches, and arching fronds */
function buildOilPalmTree(
  parent: THREE.Object3D,
  x: number, y: number, z: number,
  opts: {
    height?: number;
    radius?: number;
    frondLen?: number;
    bunchKind?: "red" | "gold" | "hollow" | "none";
    leanZ?: number;
    leanX?: number;
    trunkMat: THREE.Material;
    frondMat: THREE.Material;
    frondLightMat: THREE.Material;
    seed: number;
  },
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const h = opts.height ?? 16;
  const rad = opts.radius ?? 1.05;
  const flen = opts.frondLen ?? 8.2;
  const r = rng(opts.seed);

  // Segmented trunk with oil-palm flared crown base
  const segs = 4;
  for (let s = 0; s < segs; s++) {
    const t0 = s / segs;
    const sh = h / segs;
    const rBot = rad * (1.22 - t0 * 0.28);
    const rTop = rad * (1.14 - (t0 + 1 / segs) * 0.22);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, sh + 0.15, 7), opts.trunkMat);
    const ox = (opts.leanX ?? 0) * t0 * t0 * h * 0.18;
    const oz = (opts.leanZ ?? 0) * t0 * t0 * h * 0.18;
    seg.position.set(ox, s * sh + sh * 0.5, oz);
    seg.castShadow = true;
    seg.receiveShadow = true;
    g.add(seg);
  }

  const crownX = (opts.leanX ?? 0) * h * 0.18;
  const crownZ = (opts.leanZ ?? 0) * h * 0.18;

  // Hanging fruit bunches under the crown
  if (opts.bunchKind && opts.bunchKind !== "none") {
    const count = opts.bunchKind === "hollow" ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2 + (i * Math.PI * 2) / count;
      const b = makePalmBunch(opts.bunchKind, opts.bunchKind === "hollow" ? 0.85 : 1.05);
      b.position.set(
        crownX + Math.cos(a) * (rad * 1.12),
        h - 1.2 + (opts.bunchKind === "hollow" ? 0.5 : 0),
        crownZ + Math.sin(a) * (rad * 1.12),
      );
      g.add(b);
    }
  }

  // 12 arching 3D palm fronds in 2 tiers
  const frondCount = 12;
  for (let i = 0; i < frondCount; i++) {
    const tier = i % 2;
    const ang = (i / frondCount) * Math.PI * 2 + r() * 0.2;
    const fg = new THREE.Group();
    fg.position.set(crownX, h - 0.25 + tier * 0.55, crownZ);
    fg.rotation.y = ang;

    const pitch0 = tier === 0 ? 0.34 : 0.62;
    const mat = tier === 0 ? opts.frondMat : opts.frondLightMat;
    // 3 arched segments forming the frond spine + wide leaflet blades
    let px = 0, py = 0;
    const stepLen = flen / 3;
    for (let k = 0; k < 3; k++) {
      const segPitch = pitch0 - k * 0.42;
      const wBlade = (k === 1 ? 2.1 : k === 0 ? 1.55 : 1.15) * (flen / 8.2);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(stepLen * 1.06, 0.22, wBlade), mat);
      const cx = px + Math.cos(segPitch) * (stepLen * 0.5);
      const cy = py + Math.sin(segPitch) * (stepLen * 0.5);
      blade.position.set(cx, cy, 0);
      blade.rotation.z = segPitch;
      blade.castShadow = true;
      fg.add(blade);
      px += Math.cos(segPitch) * stepLen;
      py += Math.sin(segPitch) * stepLen;
    }
    g.add(fg);
  }

  parent.add(g);
  return g;
}

/** Fluffy sculpted cumulus cloud cluster */
function addCloudCluster(
  parent: THREE.Object3D,
  x: number, y: number, z: number,
  scaleX: number, scaleY: number, scaleZ: number,
  mat: THREE.Material,
  seed: number,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const r = rng(seed);
  const puffs = [
    [0, 0, 0, 1.0],
    [-0.7, -0.1, 0.25, 0.78],
    [0.72, -0.08, -0.18, 0.82],
    [-0.3, -0.18, -0.62, 0.72],
    [0.35, -0.15, 0.62, 0.76],
    [0.05, 0.28, 0.08, 0.66],
  ];
  for (const [px, py, pz, pr] of puffs) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(pr, 1), mat);
    m.position.set(
      px * scaleX * 0.55 + (r() - 0.5) * 0.3,
      py * scaleY * 0.6,
      pz * scaleZ * 0.55 + (r() - 0.5) * 0.3,
    );
    m.scale.set(scaleX * 0.52, scaleY * 0.52, scaleZ * 0.52);
    m.receiveShadow = true;
    g.add(m);
  }
  parent.add(g);
}

/** Build a blocky Indonesian palm-harvest pickup truck */
function addPalmTruck(parent: THREE.Object3D, x: number, z: number, yaw: number, night: boolean) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  const cabMat = new THREE.MeshStandardMaterial({ color: "#e5a31c", roughness: 0.48 });
  const bedMat = new THREE.MeshStandardMaterial({ color: "#324966", roughness: 0.62 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#7a5230", roughness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#4e7896", roughness: 0.2, metalness: 0.25 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#1a1d24", roughness: 0.9 });
  const headMat = new THREE.MeshStandardMaterial({
    color: "#fff4c8",
    emissive: new THREE.Color("#ffd87a"),
    emissiveIntensity: night ? 1.2 : 0.08,
  });

  // Chassis & cab
  addBox(g, 3.6, 0.7, 7.6, 0, 1.0, 0, bedMat);
  addBox(g, 3.4, 2.3, 2.7, 0, 2.4, 2.2, cabMat);
  addBox(g, 3.0, 1.0, 0.14, 0, 2.7, 3.56, glassMat, false);
  // Wooden cargo rails
  addBox(g, 3.5, 1.5, 4.4, 0, 2.0, -1.5, woodMat);
  // Loaded orange palm bunches in truck bed
  for (let i = 0; i < 6; i++) {
    const b = makePalmBunch("red", 0.75);
    b.position.set(((i % 2) - 0.5) * 1.4, 3.0 + (i % 3 === 0 ? 0.35 : 0), -0.3 - Math.floor(i / 2) * 1.3);
    g.add(b);
  }
  // Headlights
  addBox(g, 0.55, 0.35, 0.14, -1.1, 1.35, 3.82, headMat, false);
  addBox(g, 0.55, 0.35, 0.14, 1.1, 1.35, 3.82, headMat, false);
  // Wheels
  for (const wx of [-1.85, 1.85]) {
    for (const wz of [-2.2, 2.2]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.52, 12), wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.75, wz);
      g.add(w);
    }
  }
  parent.add(g);
}

/** Build a Sky Market wooden trading stall with striped awning, 3D sign, lantern, and merchandise */
function addSkyStall(
  parent: THREE.Object3D,
  x: number, y: number, z: number,
  yaw: number,
  label: string,
  awningColor: string,
  signBg: string,
  night: boolean,
  propKind: "bike" | "wok" | "house" | "gold",
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;

  const woodMat = new THREE.MeshStandardMaterial({ color: "#8c5d36", roughness: 0.86 });
  const counterMat = new THREE.MeshStandardMaterial({ color: "#d6b88e", roughness: 0.8 });
  const awningMat = new THREE.MeshStandardMaterial({ map: makeAwningTex(awningColor), roughness: 0.75 });
  const signMat = new THREE.MeshStandardMaterial({
    map: makeSignTex(label, signBg, "#ffffff", "#ffd34e"),
    roughness: 0.45,
    emissive: new THREE.Color(signBg),
    emissiveIntensity: night ? 0.24 : 0.04,
  });

  // Counter & 4 corner posts
  addBox(g, 7.6, 2.4, 3.2, 0, 1.2, 0, counterMat);
  addBox(g, 8.0, 0.3, 3.6, 0, 2.5, 0, woodMat);
  for (const px of [-3.6, 3.6]) {
    for (const pz of [-1.4, 1.4]) {
      addBox(g, 0.36, 6.2, 0.36, px, 3.1, pz, woodMat);
    }
  }
  // Slanted striped awning roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 4.8), awningMat);
  roof.position.set(0, 6.3, 0.3);
  roof.rotation.x = 0.22;
  roof.castShadow = true;
  g.add(roof);

  // Header sign
  addBox(g, 6.8, 1.65, 0.26, 0, 7.2, 1.5, signMat);

  // Warm sky lantern hanging from stall corner
  const lantMat = new THREE.MeshStandardMaterial({
    color: "#ffe196",
    emissive: new THREE.Color("#ffae33"),
    emissiveIntensity: night ? 0.95 : 0.12,
    roughness: 0.4,
  });
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), lantMat);
  lantern.position.set(3.2, 5.2, 1.55);
  g.add(lantern);

  // Display merchandise on the counter
  if (propKind === "bike") {
    const body = new THREE.MeshStandardMaterial({ color: "#28b7eb", roughness: 0.32, metalness: 0.45 });
    const glow = new THREE.MeshStandardMaterial({ color: "#78f0ff", emissive: new THREE.Color("#38d9ff"), emissiveIntensity: 0.55 });
    addBox(g, 2.8, 0.85, 0.9, 0, 3.4, 0, body);
    addBox(g, 0.7, 0.25, 0.95, -1.1, 2.85, 0, glow, false);
    addBox(g, 0.7, 0.25, 0.95, 1.1, 2.85, 0, glow, false);
  } else if (propKind === "wok") {
    const pan = new THREE.MeshStandardMaterial({ color: "#2c313a", roughness: 0.4, metalness: 0.5 });
    const rice = new THREE.MeshStandardMaterial({ color: "#d9913b", roughness: 0.85 });
    const w = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.7, 0.55, 14), pan);
    w.position.set(0, 2.95, 0);
    g.add(w);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), rice);
    mound.scale.set(1, 0.55, 1);
    mound.position.set(0, 3.25, 0);
    g.add(mound);
  } else if (propKind === "house") {
    const wall = new THREE.MeshStandardMaterial({ color: "#f5e8cf", roughness: 0.75 });
    const roofM = new THREE.MeshStandardMaterial({ color: "#cc5437", roughness: 0.8 });
    addBox(g, 2.2, 2.1, 1.7, 0, 3.7, 0, wall);
    addBox(g, 2.5, 0.45, 2.0, 0, 4.9, 0, roofM);
  } else {
    for (let i = -1; i <= 1; i++) {
      const b = makePalmBunch("gold", 0.78);
      b.position.set(i * 1.45, 3.2, 0);
      g.add(b);
    }
  }

  parent.add(g);
}

export function buildPalmPlantation(scene: THREE.Scene, p: PalmPlantationParams): void {
  const zone = p.zone ?? "valley";
  const night = Boolean(p.night);
  const seed = p.seed ?? 42;

  const trunkMat = new THREE.MeshStandardMaterial({ map: makePalmTrunkTex(), roughness: 0.92 });
  const frondMat = new THREE.MeshStandardMaterial({
    map: makeFrondTex(night ? "#2d6034" : "#3a8f3e", night ? "#1b3d20" : "#245c27", night ? "#4a874d" : "#68c754"),
    roughness: 0.78,
  });
  const frondLightMat = new THREE.MeshStandardMaterial({
    map: makeFrondTex(night ? "#3c7840" : "#53b046", night ? "#244f28" : "#34782d", night ? "#5aa15c" : "#84de6a"),
    roughness: 0.74,
  });
  const cloudMat = new THREE.MeshStandardMaterial({
    color: night ? "#8ea2bf" : "#f7f9fc",
    roughness: 0.94,
    emissive: new THREE.Color(night ? "#2a3b58" : "#dce8f8"),
    emissiveIntensity: night ? 0.16 : 0.08,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#8a5c36", roughness: 0.88 });

  if (zone === "valley") {
    // 1. Lush tropical valley floor + red Indonesian plantation dirt road
    const groundMat = new THREE.MeshStandardMaterial({ map: makePlantationGroundTex(), roughness: 0.95 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const roadMat = new THREE.MeshStandardMaterial({ map: makeRedDirtTex(), roughness: 0.96 });
    addBox(scene, 11.5, 0.08, 220, 0, 0.04, -50, roadMat, false, true);

    // 2. Ordered rows of 3D oil palm trees lining both sides of the red dirt lane
    const rows = [-14, -30, -48, -68, -90, 4, 22];
    const cols = [-13, -27, -43, 13, 27, 43];
    let idx = 0;
    for (const rz of rows) {
      for (const rx of cols) {
        idx++;
        const jx = ((idx * 17) % 5) - 2;
        const jz = ((idx * 23) % 5) - 2;
        const kind = idx % 4 === 0 ? "gold" : "red";
        buildOilPalmTree(scene, rx + jx, 0, rz + jz, {
          height: 15 + (idx % 4) * 1.8,
          radius: 1.0,
          frondLen: 7.8 + (idx % 3) * 0.7,
          bunchKind: kind,
          trunkMat,
          frondMat,
          frondLightMat,
          seed: seed + idx * 31,
        });
      }
    }

    // 3. Pos Timbang Sawit (wooden Indonesian weighing post) on left side of road
    const shed = new THREE.Group();
    shed.position.set(-10.5, 0, -20);
    shed.rotation.y = 0.25;
    addBox(shed, 8.0, 0.4, 6.0, 0, 0.2, 0, woodMat);
    for (const px of [-3.6, 3.6]) {
      for (const pz of [-2.6, 2.6]) {
        addBox(shed, 0.4, 5.4, 0.4, px, 2.8, pz, woodMat);
      }
    }
    const roofMat = new THREE.MeshStandardMaterial({ map: makeTileRoofTex(), roughness: 0.84 });
    const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.45, 7.2), roofMat);
    shedRoof.position.set(0, 5.7, 0);
    shedRoof.rotation.x = 0.14;
    shedRoof.castShadow = true;
    shed.add(shedRoof);
    const posSign = new THREE.MeshStandardMaterial({ map: makeSignTex("POS TIMBANG", "#1f4733", "#ffffff", "#ffd34e") });
    addBox(shed, 6.4, 1.5, 0.25, 0, 6.3, 3.1, posSign);
    // Piled palm bunches near the shed
    for (let i = 0; i < 4; i++) {
      const b = makePalmBunch(i === 0 ? "gold" : "red", 0.9);
      b.position.set(-2.0 + i * 1.35, 1.0, 1.2);
      shed.add(b);
    }
    scene.add(shed);

    // 4. Plantation pickup truck on the right road shoulder
    addPalmTruck(scene, 7.6, -26, -0.18, night);

    // 5. THE COLOSSAL SKY PALM TREE piercing straight into the clouds in the background!
    const giantTrunk = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 8.8, 175, 10), trunkMat);
    giantTrunk.position.set(0, 87, -125);
    giantTrunk.castShadow = true;
    scene.add(giantTrunk);
    // Giant canopy fronds bursting through a high ring of sunlit clouds
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const gf = new THREE.Mesh(new THREE.BoxGeometry(36, 1.6, 8.5), i % 2 === 0 ? frondMat : frondLightMat);
      gf.position.set(Math.cos(a) * 18, 148, -125 + Math.sin(a) * 18);
      gf.rotation.y = -a;
      gf.rotation.z = 0.22;
      scene.add(gf);
    }
    addCloudCluster(scene, 0, 146, -125, 42, 12, 34, cloudMat, seed + 501);
    addCloudCluster(scene, -36, 142, -118, 26, 9, 22, cloudMat, seed + 502);
    addCloudCluster(scene, 38, 144, -120, 28, 10, 24, cloudMat, seed + 503);
    return;
  }

  if (zone === "backyard") {
    // 1. Cozy village yard behind Grandpa's house
    const groundMat = new THREE.MeshStandardMaterial({ map: makePlantationGroundTex(), roughness: 0.95 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Warm sunlit village house behind left-back
    const wallMat = new THREE.MeshStandardMaterial({ color: "#f0e2c8", roughness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ map: makeTileRoofTex(), roughness: 0.82 });
    const winMat = new THREE.MeshStandardMaterial({ color: "#4d7894", roughness: 0.25 });
    addBox(scene, 20, 9.5, 12, -12, 4.75, -22, wallMat);
    const houseRoof = new THREE.Mesh(new THREE.ConeGeometry(16, 5.2, 4), roofMat);
    houseRoof.rotation.y = Math.PI / 4;
    houseRoof.position.set(-12, 12.0, -22);
    houseRoof.castShadow = true;
    scene.add(houseRoof);
    addBox(scene, 3.2, 3.0, 0.2, -15, 5.4, -15.9, winMat, false);
    addBox(scene, 3.2, 3.0, 0.2, -7.5, 5.4, -15.9, winMat, false);

    // Woven wooden backyard fence
    const fenceMat = new THREE.MeshStandardMaterial({ color: "#9c7046", roughness: 0.9 });
    for (let fx = -28; fx <= 28; fx += 3.2) {
      addBox(scene, 0.35, 3.2, 0.35, fx, 1.6, -13.5, fenceMat);
    }
    addBox(scene, 58, 0.28, 0.22, 0, 2.5, -13.5, fenceMat);
    addBox(scene, 58, 0.28, 0.22, 0, 1.1, -13.5, fenceMat);

    // THE SKINNY LEANING BACKYARD OIL PALM (our mascot's inheritance!)
    buildOilPalmTree(scene, -4.4, 0, -5.2, {
      height: 10.2,
      radius: 0.52,
      frondLen: 5.0,
      bunchKind: "hollow",
      leanX: 0.45,
      leanZ: 0.2,
      trunkMat,
      frondMat,
      frondLightMat,
      seed: seed + 77,
    });

    // Wicker basket with pale hollow palm bunches beside the skinny tree
    const basketMat = new THREE.MeshStandardMaterial({ color: "#b5834a", roughness: 0.92 });
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, 1.6, 10), basketMat);
    basket.position.set(-1.4, 0.8, -4.6);
    basket.castShadow = true;
    scene.add(basket);
    for (let i = 0; i < 3; i++) {
      const hb = makePalmBunch("hollow", 0.65);
      hb.position.set(-1.7 + i * 0.55, 1.75 + (i === 1 ? 0.3 : 0), -4.6 + (i % 2) * 0.3);
      scene.add(hb);
    }

    // Neighbor's towering lush golden palm trees peering over the backyard fence for contrast
    for (let i = 0; i < 8; i++) {
      const nx = -26 + i * 8.5;
      buildOilPalmTree(scene, nx, 0, -24 - (i % 2) * 8, {
        height: 18 + (i % 3) * 2.5,
        radius: 1.05,
        frondLen: 8.5,
        bunchKind: "gold",
        trunkMat,
        frondMat,
        frondLightMat,
        seed: seed + 200 + i * 19,
      });
    }
    return;
  }

  if (zone === "cloudMarket") {
    // Tiltable Sky Market container (for the dramatic tilting/falling crisis!)
    const deck = new THREE.Group();
    const tiltRad = ((p.tiltDeg ?? 0) * Math.PI) / 180;
    deck.rotation.z = tiltRad;
    scene.add(deck);

    // 1. Handcrafted wooden plank market boardwalk floating atop billowy cumulus clouds!
    const deckFloorMat = new THREE.MeshStandardMaterial({
      map: makeBoardwalkTex(night),
      roughness: 0.88,
    });
    const walkDeck = new THREE.Mesh(new THREE.CylinderGeometry(35, 31, 3.6, 20), deckFloorMat);
    walkDeck.position.set(0, -1.85, -10);
    walkDeck.receiveShadow = true;
    deck.add(walkDeck);

    // Woven timber perimeter balustrade posts + rope rails around the cloud edge
    const postMat = new THREE.MeshStandardMaterial({ color: "#734b2b", roughness: 0.9 });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      addBox(deck, 0.55, 2.4, 0.55, Math.cos(a) * 28.5, 1.2, -10 + Math.sin(a) * 28.5, postMat);
    }

    // Sculpted billowing cloud rim cradling the boardwalk
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      addCloudCluster(
        deck,
        Math.cos(a) * 32,
        -2.0 + (i % 2) * 0.6,
        -10 + Math.sin(a) * 32,
        13, 5.4, 13,
        cloudMat,
        seed + 600 + i * 7,
      );
    }

    // 2. Massive central Giant Palm Trunk rising underneath & radiating serrated support fronds!
    const hugeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 6.2, 140, 10), trunkMat);
    hugeTrunk.position.set(0, -72, -16);
    deck.add(hugeTrunk);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const isBroken = Boolean(p.brokenFrond) && i === 0;
      const fg = new THREE.Group();
      fg.position.set(0, -1.6, -16);
      fg.rotation.y = a;
      addBox(fg, 22, 1.3, 4.8, 12, 0, 0, i % 2 === 0 ? frondMat : frondLightMat);
      if (isBroken) {
        const tip = addBox(fg, 16, 1.2, 4.4, 28, -4.5, 0, frondMat);
        tip.rotation.z = -0.45;
      } else {
        addBox(fg, 16, 1.1, 4.2, 29, 0.9, 0, frondLightMat);
      }
      deck.add(fg);
    }

    // 3. Sky Market Entrance Archway + 100-TON Weight Scale Signboard!
    const alert = Boolean(p.gateAlert);
    const gateZ = -22;
    addBox(deck, 1.4, 12.5, 1.4, -7.2, 6.2, gateZ, woodMat);
    addBox(deck, 1.4, 12.5, 1.4, 7.2, 6.2, gateZ, woodMat);
    addBox(deck, 17.5, 1.4, 1.8, 0, 12.4, gateZ, woodMat);
    const gateSignMat = new THREE.MeshStandardMaterial({
      map: makeSignTex(
        alert ? "OVERLOAD! >100 TON" : "PASAR LANGIT",
        alert ? "#9e1919" : "#1c4a6b",
        "#ffffff",
        alert ? "#ff5252" : "#ffd34e",
        alert ? "BAHAYA! BEBAN LEBIH" : "MAX BEBAN 100 TON",
      ),
      roughness: 0.4,
      emissive: new THREE.Color(alert ? "#ff2626" : "#3a89c9"),
      emissiveIntensity: alert ? 0.55 : night ? 0.25 : 0.06,
    });
    addBox(deck, 14.5, 3.6, 0.5, 0, 14.5, gateZ + 0.3, gateSignMat);

    // Floor scale plate under the gate
    const scaleMat = new THREE.MeshStandardMaterial({
      color: alert ? "#ff4040" : "#38c97a",
      emissive: new THREE.Color(alert ? "#ff2424" : "#22a85f"),
      emissiveIntensity: alert ? 0.48 : 0.14,
      roughness: 0.45,
    });
    addBox(deck, 11.0, 0.22, 4.2, 0, 0.11, gateZ + 2.5, scaleMat, false, true);

    // 4. Living 3D Market Stalls flanking both sides + rear skyline stalls behind the gate!
    addSkyStall(deck, -15.0, 0, -6.5, 0.48, "MOTOR TERBANG", "#2c82c9", "#183e63", night, "bike");
    addSkyStall(deck, -15.5, 0, -19.5, 0.28, "WAJAN AJAIB", "#d9534f", "#6e2121", night, "wok");
    addSkyStall(deck, 15.0, 0, -6.5, -0.48, "RUMAH 3 LANTAI", "#e69a28", "#613e0f", night, "house");
    addSkyStall(deck, 15.5, 0, -19.5, -0.28, "TUKAR SAWIT", "#389c6a", "#174f35", night, "gold");
    addSkyStall(deck, -9.0, 0, -31.0, 0.12, "SAWIT EMAS", "#c97a2c", "#5e3310", night, "gold");
    addSkyStall(deck, 9.0, 0, -31.0, -0.12, "BENGKEL AWAN", "#4874b8", "#1d355e", night, "bike");

    // Harvest crates, barrels, and glowing palm bunches dressing the walkways (boosts architectural detail!)
    const crateMat = new THREE.MeshStandardMaterial({ color: "#9c6b3b", roughness: 0.88 });
    const crateSpots: [number, number][] = [[-10.2, -3.5], [10.4, -3.5], [-10.8, -14.0], [10.8, -14.0], [-7.5, -25.5], [7.5, -25.5]];
    for (let i = 0; i < crateSpots.length; i++) {
      const [cx, cz] = crateSpots[i];
      addBox(deck, 1.9, 1.6, 1.9, cx, 0.8, cz, crateMat);
      const b = makePalmBunch(i % 2 === 0 ? "gold" : "red", 0.65);
      b.position.set(cx, 2.05, cz);
      deck.add(b);
    }

    // 5. Overhead festival lantern strings + colorful bunting pennants!
    const cordMat = new THREE.MeshStandardMaterial({ color: "#3d332a", roughness: 0.9 });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: "#ffe4a0",
      emissive: new THREE.Color("#ffb538"),
      emissiveIntensity: night ? 0.85 : 0.14,
      roughness: 0.35,
    });
    const flagCols = ["#e8563a", "#f2bc38", "#38b6d9", "#4db862"];
    const flagMats = flagCols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.72 }));
    for (const sz of [-3.5, -12.0, -18.5]) {
      addBox(deck, 30, 0.1, 0.1, 0, 10.4, sz, cordMat, false);
      for (let lx = -12; lx <= 12; lx += 3.0) {
        const flag = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 3), flagMats[Math.abs(Math.round(lx)) % 4]);
        flag.rotation.z = Math.PI;
        flag.position.set(lx, 9.85, sz);
        deck.add(flag);
        if (Math.round(lx) % 6 === 0) {
          const b = new THREE.Mesh(new THREE.SphereGeometry(0.44, 8, 8), bulbMat);
          b.position.set(lx + 1.5, 10.0, sz);
          deck.add(b);
        }
      }
    }

    // 6. Background distant drifting clouds + nearby sky palm tips so horizon feels 500m up!
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addCloudCluster(scene, Math.cos(a) * 90, -10 + (i % 3) * 8, -20 + Math.sin(a) * 90, 28, 9, 24, cloudMat, seed + 800 + i);
    }
    return;
  }

  // zone === "underCloud": Dramatic underside catwalk & sculpted warm-air cavity beneath the tilting cloud deck!
  const ledge = new THREE.Group();
  scene.add(ledge);

  // Foreground cracked giant palm frond walkway with serrated leaflet texture & timber reinforcement ribs!
  addBox(ledge, 16, 1.2, 24, 0, -0.6, -2, frondMat, true, true);
  for (let rz = -12; rz <= 8; rz += 4.5) {
    addBox(ledge, 16.4, 0.35, 0.65, 0, 0.08, rz, woodMat, true, true);
  }
  // Jagged fractured edge on right side of frond (where Bagas dangles!)
  const snappedTip = addBox(ledge, 6.5, 1.0, 5.0, 9.8, -1.6, -5.5, frondLightMat);
  snappedTip.rotation.z = -0.22;

  // Massive overhanging underside of the Sky Market: wooden support rafters + sculpted billowy cumulus ceiling!
  const rafterMat = new THREE.MeshStandardMaterial({ color: "#6e4829", roughness: 0.9 });
  for (let rx = -14; rx <= 14; rx += 5.5) {
    addBox(ledge, 0.9, 1.1, 22, rx, 9.8, -14, rafterMat);
  }
  addBox(ledge, 36, 1.0, 1.4, 0, 9.2, -5.5, rafterMat);
  addCloudCluster(ledge, 0, 12.2, -16, 48, 8.5, 28, cloudMat, seed + 901);
  addCloudCluster(ledge, -22, 10.2, -12, 22, 6.5, 18, cloudMat, seed + 902);
  addCloudCluster(ledge, 22, 10.2, -12, 22, 6.5, 18, cloudMat, seed + 903);

  // Warm glowing lanterns hanging from the underside rafters (above caption band!)
  const underBulbMat = new THREE.MeshStandardMaterial({
    color: "#ffe296",
    emissive: new THREE.Color("#ffae38"),
    emissiveIntensity: night ? 0.9 : 0.16,
    roughness: 0.35,
  });
  for (const lx of [-10, -3.5, 3.5, 10]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), underBulbMat);
    l.position.set(lx, 8.4, -5.5);
    ledge.add(l);
  }

  // Warm golden buoyancy chamber glow tucked high under the rafters
  const cavityMat = new THREE.MeshStandardMaterial({
    color: "#ffdf96",
    emissive: new THREE.Color("#ffa938"),
    emissiveIntensity: night ? 0.38 : 0.20,
    roughness: 0.7,
    transparent: true,
    opacity: 0.45,
  });
  const cavity = new THREE.Mesh(new THREE.BoxGeometry(26, 2.8, 12), cavityMat);
  cavity.position.set(0, 8.0, -15);
  ledge.add(cavity);

  // Giant palm trunk column descending into the misty abyss + diagonal frond struts
  const abyssTrunk = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.6, 120, 10), trunkMat);
  abyssTrunk.position.set(-13, -40, -22);
  ledge.add(abyssTrunk);
  const strut = addBox(ledge, 18, 1.2, 3.6, -4, 3.5, -18, frondMat);
  strut.rotation.z = 0.42;

  // Far-below textured palm plantation patchwork (gives true 500-meter altitude vertigo!)
  const farGroundMat = new THREE.MeshStandardMaterial({
    map: makePlantationGroundTex(),
    color: night ? "#395944" : "#80b868",
    roughness: 0.98,
  });
  const farValley = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), farGroundMat);
  farValley.rotation.x = -Math.PI / 2;
  farValley.position.set(0, -64, -60);
  scene.add(farValley);

  // Distant floating clouds midway down
  addCloudCluster(scene, -22, -20, -42, 24, 6, 18, cloudMat, seed + 911);
  addCloudCluster(scene, 24, -24, -48, 28, 7, 22, cloudMat, seed + 912);
}
