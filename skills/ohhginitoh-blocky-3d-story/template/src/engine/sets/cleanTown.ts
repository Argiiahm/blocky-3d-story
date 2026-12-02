// Full-3D living Roblox-style modern city districts (zero flat half-stuck boxes!)
// Supports 4 distinct living zones: "park" (park square + clock tower + cafes), "street" (busy commercial avenue),
// "plaza" (grand downtown city square + illuminated skyscrapers), and "school" (bright campus courtyard),
// plus `night: true` so every window, shop sign, streetlamp, and car headlight genuinely lights up at night!
import * as THREE from "three";

export interface CleanTownParams {
  zone?: "park" | "street" | "plaza" | "school";
  bench?: boolean;
  clockHour?: number;
  clockMinute?: number;
  night?: boolean;
}

export const CLEAN_TOWN_DEFAULTS: CleanTownParams = {
  zone: "park",
  bench: true,
  clockHour: 9,
  clockMinute: 0,
  night: false,
};

const texCache = new Map<string, THREE.CanvasTexture>();
const cachedTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  let t = texCache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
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

const makeTileRoofTexture = () =>
  cachedTex("tileRoof", 512, 512, (g) => {
    g.fillStyle = "#c96a42";
    g.fillRect(0, 0, 512, 512);
    const rows = 10, cols = 8, rh = 512 / rows, cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let k = -1; k <= cols; k++) {
        const x = k * cw + off, y = r * rh;
        const shade = ((r * 7 + k * 13) % 5) * 4 - 8;
        g.fillStyle = `rgb(${205 + shade}, ${108 + Math.round(shade * 0.6)}, ${68 + Math.round(shade * 0.4)})`;
        g.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        g.fillStyle = "rgba(0,0,0,0.16)";
        g.fillRect(x, y + rh - 5, cw, 5);
        g.fillStyle = "rgba(255,235,215,0.12)";
        g.fillRect(x + 2, y + 2, cw - 4, 4);
      }
    }
  }, [2.5, 2.5]);

const makeClockTexture = (hour = 9, minute = 0) =>
  cachedTex(`clock_${hour}_${minute}`, 512, 512, (g) => {
    const cx = 256, cy = 256, R = 224;
    g.clearRect(0, 0, 512, 512);
    g.fillStyle = "#f6f4ec";
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#2b4d46"; g.lineWidth = 18; g.stroke();
    g.fillStyle = "#161b22";
    g.font = '800 42px "Poppins", Arial, sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      g.fillText(String(i), cx + Math.cos(a) * (R * 0.76), cy + Math.sin(a) * (R * 0.76));
      g.fillRect(cx + Math.cos(a) * (R * 0.92) - 3, cy + Math.sin(a) * (R * 0.92) - 3, 6, 6);
    }
    const hAng = ((hour % 12) + minute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
    const mAng = (minute / 60) * Math.PI * 2 - Math.PI / 2;
    g.strokeStyle = "#141820"; g.lineCap = "round";
    g.lineWidth = 13; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(hAng) * (R * 0.48), cy + Math.sin(hAng) * (R * 0.48)); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(mAng) * (R * 0.68), cy + Math.sin(mAng) * (R * 0.68)); g.stroke();
    g.fillStyle = "#e03838"; g.beginPath(); g.arc(cx, cy, 13, 0, Math.PI * 2); g.fill();
  });

const makeSignTexture = (label: string, bg: string, fg = "#ffffff", border = "#38d9ff") =>
  cachedTex(`sign_${label}_${bg}_${border}`, 512, 160, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 160);
    g.strokeStyle = border;
    g.lineWidth = 12;
    g.strokeRect(8, 8, 496, 144);
    g.fillStyle = fg;
    g.font = '900 66px "Poppins", "Arial Black", sans-serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 256, 84);
  });

const makeAwningTexture = (c1: string, c2 = "#f8f5ee") =>
  cachedTex(`awn_${c1}_${c2}`, 256, 256, (g) => {
    const n = 8, sw = 256 / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 === 0 ? c1 : c2;
      g.fillRect(i * sw, 0, sw + 1, 256);
    }
    const sh = g.createLinearGradient(0, 0, 0, 256);
    sh.addColorStop(0, "rgba(0,0,0,0.08)");
    sh.addColorStop(1, "rgba(0,0,0,0.22)");
    g.fillStyle = sh;
    g.fillRect(0, 0, 256, 256);
  });

const makePaverTexture = (base = "#cbc6be", line = "#b2aca4") =>
  cachedTex(`paver_${base}_${line}`, 512, 512, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = line;
    g.lineWidth = 4;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    // Subtle natural paver tonal variation so ground never looks flat plastic
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r * 5 + c * 3) % 4 === 0) {
          g.fillStyle = "rgba(0,0,0,0.035)";
          g.fillRect(c * 64 + 2, r * 64 + 2, 60, 60);
        }
      }
    }
  }, [24, 24]);

const makeWindowFacade = (wall: string, band: string, glass: string, night: boolean, seed = 1) =>
  cachedTex(`win_${wall}_${glass}_${night ? 1 : 0}_${seed}`, 512, 512, (g) => {
    g.fillStyle = wall;
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = band;
    for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 16);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const wx = 18 + c * 124, wy = 24 + r * 128;
        g.fillStyle = "#323a48";
        g.fillRect(wx - 4, wy - 4, 96, 84);
        const lit = night && ((r * 7 + c * 11 + seed * 3) % 3 !== 0);
        if (lit) {
          const warm = (r + c + seed) % 2 === 0;
          g.fillStyle = warm ? "#ffd884" : "#8ce2ff";
          g.fillRect(wx, wy, 88, 76);
          g.fillStyle = "rgba(255,255,255,0.35)";
          g.fillRect(wx + 6, wy + 6, 36, 64);
        } else {
          g.fillStyle = night ? "#1b2436" : glass;
          g.fillRect(wx, wy, 88, 76);
          if (!night) {
            g.fillStyle = "rgba(255,255,255,0.28)";
            g.fillRect(wx + 6, wy + 6, 32, 64);
          }
        }
        // Center mullion
        g.fillStyle = "#323a48";
        g.fillRect(wx + 42, wy, 4, 76);
      }
    }
  }, [1, 1]);

export function buildCleanTown(scene: THREE.Scene, params: CleanTownParams = CLEAN_TOWN_DEFAULTS) {
  const zone = params.zone ?? "park";
  const night = Boolean(params.night);

  const add = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
    cast = true,
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.castShadow = cast;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };

  // Shared materials
  const darkIron = new THREE.MeshStandardMaterial({ color: "#262b36", roughness: 0.45, metalness: 0.45 });
  const concrete = new THREE.MeshStandardMaterial({ color: night ? "#747a88" : "#d8d4cc", roughness: 0.82 });
  const roofTile = new THREE.MeshStandardMaterial({ map: makeTileRoofTexture(), roughness: 0.72 });
  const glassDay = new THREE.MeshStandardMaterial({ color: "#88b6dc", roughness: 0.18, metalness: 0.25 });
  const glassLit = new THREE.MeshStandardMaterial({ color: "#ffe29a", emissive: new THREE.Color("#ffb84c"), emissiveIntensity: night ? 1.1 : 0.15, roughness: 0.25 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#8a5332", roughness: 0.68 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#6f492e", roughness: 0.86 });
  const leafDark = new THREE.MeshStandardMaterial({ color: night ? "#244c2c" : "#3a9432", roughness: 0.85 });
  const leafLight = new THREE.MeshStandardMaterial({ color: night ? "#32663c" : "#56bc42", roughness: 0.82 });

  // ------------------------------------------------------------------ reusable real 3D architectural builders
  const addTree = (x: number, z: number, sc = 1.0, planter = false) => {
    if (planter) {
      add(new THREE.BoxGeometry(3.2 * sc, 0.9, 3.2 * sc), new THREE.MeshStandardMaterial({ color: "#a46a4e", roughness: 0.85 }), [x, 0.45, z]);
      add(new THREE.BoxGeometry(2.8 * sc, 0.2, 2.8 * sc), new THREE.MeshStandardMaterial({ color: "#4e3826", roughness: 0.95 }), [x, 0.92, z]);
    }
    const baseY = planter ? 0.9 : 0;
    add(new THREE.BoxGeometry(1.0 * sc, 4.0 * sc, 1.0 * sc), trunkMat, [x, baseY + 2.0 * sc, z]);
    add(new THREE.BoxGeometry(4.4 * sc, 2.1 * sc, 4.4 * sc), leafDark, [x, baseY + 4.6 * sc, z]);
    add(new THREE.BoxGeometry(3.3 * sc, 1.9 * sc, 3.3 * sc), leafLight, [x, baseY + 6.2 * sc, z]);
    add(new THREE.BoxGeometry(1.9 * sc, 1.3 * sc, 1.9 * sc), leafLight, [x, baseY + 7.4 * sc, z]);
  };

  const addLamp = (x: number, z: number, armDir = 1) => {
    add(new THREE.CylinderGeometry(0.22, 0.30, 8.6, 12), darkIron, [x, 4.3, z]);
    add(new THREE.BoxGeometry(0.9, 0.5, 0.9), concrete, [x, 0.25, z]);
    add(new THREE.BoxGeometry(1.8, 0.18, 0.18), darkIron, [x + armDir * 0.85, 8.5, z]);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: "#fff4d2",
      emissive: new THREE.Color("#ffd278"),
      emissiveIntensity: night ? 1.5 : 0.25,
      roughness: 0.2,
    });
    add(new THREE.SphereGeometry(0.45, 14, 10), bulbMat, [x + armDir * 1.65, 8.2, z], [0, 0, 0], false);
  };

  const addBench = (x: number, z: number, yaw = 0) => {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = yaw;
    const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...p); m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; grp.add(m);
    };
    for (const dz of [-0.55, 0, 0.55]) mk(new THREE.BoxGeometry(6.8, 0.22, 0.42), woodMat, [0, 1.38, dz]);
    for (const dy of [2.15, 2.75, 3.35]) mk(new THREE.BoxGeometry(6.8, 0.44, 0.22), woodMat, [0, dy, -0.85], [-0.1, 0, 0]);
    for (const sx of [-2.9, 2.9]) {
      mk(new THREE.BoxGeometry(0.24, 1.4, 1.7), darkIron, [sx, 0.7, 0]);
      mk(new THREE.BoxGeometry(0.24, 2.4, 0.24), darkIron, [sx, 2.5, -0.88]);
      mk(new THREE.BoxGeometry(0.28, 0.18, 1.5), darkIron, [sx, 2.25, -0.15]);
    }
    scene.add(grp);
  };

  const addCar = (x: number, z: number, color: string, yaw = 0) => {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = yaw;
    const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.25 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: "#151820", roughness: 0.8 });
    const rimMat = new THREE.MeshStandardMaterial({ color: "#cfd8e4", roughness: 0.3, metalness: 0.6 });
    const headMat = new THREE.MeshStandardMaterial({ color: "#fff8d6", emissive: new THREE.Color("#ffe89e"), emissiveIntensity: night ? 1.4 : 0.2 });
    const tailMat = new THREE.MeshStandardMaterial({ color: "#ff3648", emissive: new THREE.Color("#ff2438"), emissiveIntensity: night ? 1.2 : 0.25 });
    const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...p); m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; grp.add(m);
    };
    mk(new THREE.BoxGeometry(3.4, 1.35, 6.8), bodyMat, [0, 1.35, 0]);
    mk(new THREE.BoxGeometry(3.0, 1.25, 3.6), bodyMat, [0, 2.55, -0.25]);
    mk(new THREE.BoxGeometry(2.75, 0.95, 3.72), glassDay, [0, 2.58, -0.25]);
    mk(new THREE.BoxGeometry(3.12, 0.95, 3.1), glassDay, [0, 2.58, -0.25]);
    // Bumpers & lights
    mk(new THREE.BoxGeometry(3.5, 0.35, 0.35), darkIron, [0, 0.85, 3.45]);
    mk(new THREE.BoxGeometry(3.5, 0.35, 0.35), darkIron, [0, 0.85, -3.45]);
    for (const sx of [-1.1, 1.1]) {
      mk(new THREE.BoxGeometry(0.65, 0.35, 0.12), headMat, [sx, 1.5, 3.42]);
      mk(new THREE.BoxGeometry(0.65, 0.35, 0.12), tailMat, [sx, 1.5, -3.42]);
    }
    // 4 wheels
    for (const sx of [-1.72, 1.72]) {
      for (const sz of [-2.1, 2.1]) {
        mk(new THREE.CylinderGeometry(0.72, 0.72, 0.45, 16), wheelMat, [sx, 0.72, sz], [0, 0, Math.PI / 2]);
        mk(new THREE.CylinderGeometry(0.36, 0.36, 0.48, 12), rimMat, [sx, 0.72, sz], [0, 0, Math.PI / 2]);
      }
    }
    scene.add(grp);
  };

  /** Real 3D Multi-Story Storefront Building: striped awning, glowing display window, 3D doorway, protruding balconies, signboard & rooftop HVAC! */
  const addShopBuilding = (opts: {
    x: number; z: number; w?: number; h?: number; d?: number; yaw?: number;
    wall: string; trim: string; awning: string; sign: string; signBg?: string; accent?: string; seed?: number;
  }) => {
    const w = opts.w ?? 14, h = opts.h ?? 15, d = opts.d ?? 11;
    const grp = new THREE.Group();
    grp.position.set(opts.x, 0, opts.z);
    grp.rotation.y = opts.yaw ?? 0;

    const wallMat = new THREE.MeshStandardMaterial({ color: opts.wall, roughness: 0.78 });
    const trimMat = new THREE.MeshStandardMaterial({ color: opts.trim, roughness: 0.75 });
    const winTex = makeWindowFacade(opts.wall, opts.trim, "#9ac0de", night, opts.seed ?? 1);
    const upperMat = new THREE.MeshStandardMaterial({
      map: winTex,
      emissiveMap: night ? winTex : null,
      emissive: night ? new THREE.Color("#ffdca0") : new THREE.Color("#000000"),
      emissiveIntensity: night ? 0.35 : 0,
      roughness: 0.75,
    });
    const awnMat = new THREE.MeshStandardMaterial({ map: makeAwningTexture(opts.awning), roughness: 0.7 });

    const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...p); m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; grp.add(m);
    };

    // Ground floor storefront base + upper apartment stories
    mk(new THREE.BoxGeometry(w, 5.4, d), wallMat, [0, 2.7, 0]);
    mk(new THREE.BoxGeometry(w, h - 5.4, d), upperMat, [0, 5.4 + (h - 5.4) / 2, 0]);
    // Concrete floor separator cornice & rooftop parapet
    mk(new THREE.BoxGeometry(w + 0.8, 0.55, d + 0.8), trimMat, [0, 5.5, 0]);
    mk(new THREE.BoxGeometry(w + 0.9, 0.9, d + 0.9), trimMat, [0, h + 0.45, 0]);
    // Real 3D recessed storefront glass window & doorway on +Z front
    const fz = d / 2 + 0.08;
    mk(new THREE.BoxGeometry(w * 0.48, 3.2, 0.25), darkIron, [-w * 0.16, 2.5, fz]);
    mk(new THREE.BoxGeometry(w * 0.44, 2.8, 0.30), night ? glassLit : glassDay, [-w * 0.16, 2.5, fz + 0.04]);
    // Door frame + recessed glass door
    mk(new THREE.BoxGeometry(2.5, 3.8, 0.28), darkIron, [w * 0.28, 1.9, fz]);
    mk(new THREE.BoxGeometry(2.0, 3.3, 0.32), night ? glassLit : glassDay, [w * 0.28, 2.0, fz + 0.04]);
    // Real 3D slanted striped fabric awning canopy
    mk(new THREE.BoxGeometry(w * 0.92, 0.22, 2.6), awnMat, [0, 4.9, fz + 1.0], [0.32, 0, 0]);
    // Crisp 3D illuminated shop signboard mounted above the awning!
    const signTex = makeSignTexture(opts.sign, opts.signBg ?? "#1a2030", "#ffffff", opts.accent ?? opts.awning);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: night ? 0.72 : 0.14,
      roughness: 0.35,
    });
    mk(new THREE.BoxGeometry(w * 0.66, 1.75, 0.45), darkIron, [0, 6.65, fz + 0.15]);
    mk(new THREE.PlaneGeometry(w * 0.62, 1.55), signMat, [0, 6.65, fz + 0.40]);
    // Real 3D upper balconies with railings (gives genuine architectural depth!)
    if (h >= 14) {
      for (const bx of [-w * 0.26, w * 0.26]) {
        mk(new THREE.BoxGeometry(3.6, 0.32, 1.45), trimMat, [bx, 10.2, fz + 0.65]);
        mk(new THREE.BoxGeometry(3.6, 0.12, 0.12), darkIron, [bx, 11.2, fz + 1.3]);
        for (const rx of [-1.6, -0.55, 0.55, 1.6]) {
          mk(new THREE.BoxGeometry(0.1, 1.0, 0.1), darkIron, [bx + rx, 10.7, fz + 1.3]);
        }
      }
    }
    // Rooftop HVAC unit & vent pipes
    mk(new THREE.BoxGeometry(2.8, 1.5, 2.2), concrete, [-w * 0.22, h + 1.5, -1.0]);
    mk(new THREE.CylinderGeometry(0.55, 0.55, 1.4, 12), darkIron, [w * 0.25, h + 1.4, -1.2]);
    scene.add(grp);
  };

  /** Real 3D Modern Stepped Apartment / Office Tower with protruding floor ledges, rooftop penthouse & spire! */
  const addModernTower = (opts: {
    x: number; z: number; w?: number; h?: number; d?: number; yaw?: number;
    wall?: string; band?: string; glass?: string; seed?: number;
  }) => {
    const w = opts.w ?? 18, h = opts.h ?? 34, d = opts.d ?? 14;
    const grp = new THREE.Group();
    grp.position.set(opts.x, 0, opts.z);
    grp.rotation.y = opts.yaw ?? 0;

    const wall = opts.wall ?? "#dcd8d0";
    const band = opts.band ?? "#b8b4ac";
    const winTex = makeWindowFacade(wall, band, opts.glass ?? "#96b8d8", night, opts.seed ?? 2);
    winTex.repeat.set(Math.max(1, Math.round(w / 10)), Math.max(2, Math.round(h / 12)));
    const bMat = new THREE.MeshStandardMaterial({
      map: winTex,
      emissiveMap: night ? winTex : null,
      emissive: night ? new THREE.Color("#ffdca8") : new THREE.Color("#000000"),
      emissiveIntensity: night ? 0.32 : 0,
      roughness: 0.72,
    });
    const ledgeMat = new THREE.MeshStandardMaterial({ color: band, roughness: 0.78 });

    const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...p); m.castShadow = true; m.receiveShadow = true; grp.add(m);
    };

    // Main tower + podium base
    mk(new THREE.BoxGeometry(w + 1.6, 5.5, d + 1.6), ledgeMat, [0, 2.75, 0]);
    mk(new THREE.BoxGeometry(w, h, d), bMat, [0, h / 2, 0]);
    // Protruding 3D horizontal concrete cornice ledges every ~8 studs!
    for (let y = 8; y <= h; y += 8) {
      mk(new THREE.BoxGeometry(w + 0.9, 0.55, d + 0.9), ledgeMat, [0, y, 0]);
    }
    // Stepped penthouse crown + water tower / antenna spire
    mk(new THREE.BoxGeometry(w * 0.62, 4.2, d * 0.62), ledgeMat, [0, h + 2.1, 0]);
    mk(new THREE.CylinderGeometry(0.18, 0.35, 6.5, 10), darkIron, [0, h + 7.2, 0]);
    scene.add(grp);
  };

  /** Upgraded 3D Heritage Clock Tower with corner stone pilasters, cornice, arched entrance & pitched tile roof! */
  const addClockTower = (x: number, z: number) => {
    const plaster = new THREE.MeshStandardMaterial({ color: night ? "#a8a298" : "#f2eadc", roughness: 0.78 });
    const stoneTrim = new THREE.MeshStandardMaterial({ color: night ? "#68625c" : "#d4cab8", roughness: 0.8 });
    const trimWood = new THREE.MeshStandardMaterial({ color: "#6e462c", roughness: 0.75 });
    add(new THREE.BoxGeometry(8.6, 16.8, 8.6), plaster, [x, 8.4, z]);
    // 3D corner stone pilasters
    for (const sx of [-4.2, 4.2]) {
      for (const sz of [-4.2, 4.2]) {
        add(new THREE.BoxGeometry(0.85, 16.8, 0.85), stoneTrim, [x + sx, 8.4, z + sz]);
      }
    }
    // Horizontal belt moldings + recessed wooden arched double door
    add(new THREE.BoxGeometry(9.4, 0.65, 9.4), stoneTrim, [x, 6.2, z]);
    add(new THREE.BoxGeometry(9.6, 0.75, 9.6), trimWood, [x, 16.8, z]);
    add(new THREE.BoxGeometry(3.2, 4.4, 0.45), trimWood, [x, 2.2, z + 4.22]);
    // Stepped pyramid terracotta roof + spire
    const roof = new THREE.Mesh(new THREE.ConeGeometry(7.0, 7.2, 4), roofTile);
    roof.position.set(x, 20.6, z);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    scene.add(roof);
    add(new THREE.CylinderGeometry(0.12, 0.22, 3.2, 8), darkIron, [x, 25.4, z]);
    // Crisp clock face (gently lit at night!)
    const clkTex = makeClockTexture(params.clockHour ?? 9, params.clockMinute ?? 0);
    const clkMat = new THREE.MeshStandardMaterial({
      map: clkTex, transparent: true, roughness: 0.45,
      emissiveMap: clkTex, emissive: new THREE.Color("#fff4dc"), emissiveIntensity: night ? 0.55 : 0.05,
    });
    const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 6.0), clkMat);
    clockFace.position.set(x, 11.6, z + 4.36);
    scene.add(clockFace);
  };

  const addRoad = (zCenter: number, length = 220, width = 12, vertical = false) => {
    const asphalt = new THREE.MeshStandardMaterial({ color: night ? "#222630" : "#3a3f4a", roughness: 0.92 });
    const stripe = new THREE.MeshStandardMaterial({ color: "#eef2f8", roughness: 0.8 });
    if (!vertical) {
      add(new THREE.BoxGeometry(length, 0.08, width), asphalt, [0, 0.04, zCenter], [0, 0, 0], false);
      for (let x = -length / 2 + 8; x < length / 2; x += 12) {
        add(new THREE.BoxGeometry(5.5, 0.10, 0.45), stripe, [x, 0.05, zCenter], [0, 0, 0], false);
      }
      // Zebra crosswalk in front
      for (let dz = -4.2; dz <= 4.2; dz += 1.68) {
        add(new THREE.BoxGeometry(3.6, 0.10, 0.85), stripe, [0, 0.05, zCenter + dz], [0, 0, 0], false);
      }
    } else {
      add(new THREE.BoxGeometry(width, 0.08, length), asphalt, [0, 0.04, zCenter], [0, 0, 0], false);
      for (let z = -length / 2 + 8; z < length / 2; z += 12) {
        add(new THREE.BoxGeometry(0.45, 0.10, 5.5), stripe, [0, 0.05, zCenter + z], [0, 0, 0], false);
      }
      for (let dx = -4.2; dx <= 4.2; dx += 1.68) {
        add(new THREE.BoxGeometry(0.85, 0.10, 3.6), stripe, [dx, 0.05, -2.0], [0, 0, 0], false);
      }
    }
  };

  // Distant multi-height city skyline towers so EVERY horizon is a real living metropolis!
  const addSkyline = (zBase: number) => {
    const specs: [number, number, number, number, string, number][] = [
      [-58, zBase - 14, 18, 44, "#94a6be", 1],
      [-36, zBase - 22, 20, 56, "#b4bcc8", 2],
      [-14, zBase - 28, 22, 48, "#8e9eb4", 3],
      [12,  zBase - 24, 18, 60, "#aab4c4", 4],
      [36,  zBase - 18, 20, 46, "#9aa8bc", 5],
      [60,  zBase - 12, 18, 40, "#b8c0cc", 6],
    ];
    for (const [x, z, w, h, wall, seed] of specs) {
      addModernTower({ x, z, w, h, d: 14, wall, band: "#7c8698", seed });
    }
  };

  // Base city ground plane
  const groundMat = new THREE.MeshStandardMaterial({
    map: makePaverTexture(night ? "#464c5a" : "#cbc6be", night ? "#353a46" : "#b2aca4"),
    roughness: 0.86,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // =========================================================================
  // ZONE 1: "park" — Iconic Sunlit Park Bench + Heritage Clock Tower + Real 3D Cafes & Apartments!
  // =========================================================================
  if (zone === "park") {
    const grassMat = new THREE.MeshStandardMaterial({ color: night ? "#28582e" : "#5cb846", roughness: 0.9 });
    add(new THREE.BoxGeometry(110, 0.30, 32), grassMat, [0, 0.15, -22]);
    if (params.bench !== false) addBench(0, -4.2, 0);

    // Heritage Clock Tower on right + real 3D storefronts & modern towers wrapping left, right, and rear!
    addClockTower(6.2, -16.5);
    addShopBuilding({ x: -12.0, z: -15.5, w: 13, h: 14, d: 10, yaw: 0.16, wall: "#f2e4d4", trim: "#c9b8a4", awning: "#d94e4e", sign: "KEDAI KOPI", accent: "#ffbe55", seed: 1 });
    addShopBuilding({ x: 19.0, z: -18.5, w: 13, h: 15, d: 10, yaw: -0.20, wall: "#dce8f2", trim: "#a8bacb", awning: "#2b8ac6", sign: "BAKERY", accent: "#38d9ff", seed: 2 });
    addModernTower({ x: -10.5, z: -34, w: 20, h: 36, d: 14, wall: "#e2ded6", band: "#bcb8b0", seed: 3 });
    addModernTower({ x: 16.0, z: -36, w: 18, h: 32, d: 14, wall: "#d4dce6", band: "#9aa8ba", seed: 4 });
    addSkyline(-55);

    // Park road in rear-midground + parked colorful blocky cars + streetlamps + trees!
    addRoad(-10.5, 140, 6.2, false);
    addCar(-10.5, -10.4, "#f0b830", Math.PI / 2);
    addCar(15.5, -10.6, "#eef2f8", -Math.PI / 2);
    addLamp(-6.8, -8.5, 1);
    addLamp(11.8, -8.5, -1);
    addTree(-5.0, -14.2, 1.0, true);
    addTree(-1.2, -19.5, 1.15, false);
    addTree(12.8, -14.0, 1.05, true);
    addTree(-16.5, -23.0, 1.25, false);
  }

  // =========================================================================
  // ZONE 2: "street" — Busy Living Commercial Avenue (2-lane road, shops on both sides, cars, lamps!)
  // =========================================================================
  if (zone === "street") {
    addRoad(-24, 160, 11.5, true);
    // Raised concrete sidewalks flanking the avenue
    add(new THREE.BoxGeometry(16, 0.35, 160), concrete, [-13.8, 0.175, -24], [0, 0, 0], false);
    add(new THREE.BoxGeometry(16, 0.35, 160), concrete, [13.8, 0.175, -24], [0, 0, 0], false);

    // Left avenue shops facing the road (+X)
    addShopBuilding({ x: -15.5, z: -10, w: 13, h: 15, d: 10, yaw: Math.PI / 2, wall: "#f2e5d4", trim: "#c6b5a0", awning: "#e05248", sign: "MART 24", accent: "#ff5c6c", seed: 1 });
    addShopBuilding({ x: -15.5, z: -26, w: 13, h: 18, d: 10, yaw: Math.PI / 2, wall: "#dde6f0", trim: "#a8b8ca", awning: "#2b8cc4", sign: "TOKO BUKU", accent: "#38d9ff", seed: 2 });
    addShopBuilding({ x: -15.5, z: -42, w: 14, h: 16, d: 10, yaw: Math.PI / 2, wall: "#e8e0d6", trim: "#b8aea2", awning: "#3a9c64", sign: "CAFE", accent: "#62e098", seed: 3 });
    // Right avenue shops facing the road (-X)
    addShopBuilding({ x: 15.5, z: -12, w: 13, h: 16, d: 10, yaw: -Math.PI / 2, wall: "#e6e2da", trim: "#b6b0a6", awning: "#e6942e", sign: "BAKERY", accent: "#ffd258", seed: 4 });
    addShopBuilding({ x: 15.5, z: -28, w: 13, h: 20, d: 10, yaw: -Math.PI / 2, wall: "#d6dee8", trim: "#9eaab8", awning: "#7a52b8", sign: "ARCADE", accent: "#b87cff", seed: 5 });
    addShopBuilding({ x: 15.5, z: -44, w: 14, h: 15, d: 10, yaw: -Math.PI / 2, wall: "#f0e2d6", trim: "#c4b2a4", awning: "#22969c", sign: "KEDAI KOPI", accent: "#38e8d8", seed: 6 });

    // Streetlamps, planter trees & colorful parked cars lining the avenue!
    for (const sz of [-6, -22, -38]) {
      addLamp(-7.2, sz, 1);
      addLamp(7.2, sz - 6, -1);
      addTree(-8.4, sz - 8, 0.85, true);
      addTree(8.4, sz + 2, 0.85, true);
    }
    addCar(-4.2, -16, "#e04444", 0);
    addCar(4.2, -30, "#f2c038", Math.PI);
    addCar(-4.2, -44, "#3b76d4", 0);
    addSkyline(-68);
  }

  // =========================================================================
  // ZONE 3: "plaza" — Grand Living Downtown City Square (for Gravity Tower, Dusk Turn & Night Storm!)
  // =========================================================================
  if (zone === "plaza") {
    // Decorative concentric plaza inlay ring around center Gravity Tower (z = -18)
    const ringMat = new THREE.MeshStandardMaterial({ color: night ? "#30384a" : "#b8b4aa", roughness: 0.85 });
    add(new THREE.CylinderGeometry(16, 16, 0.14, 36), ringMat, [0, 0.07, -18], [0, 0, 0], false);
    add(new THREE.CylinderGeometry(11, 11, 0.18, 36), new THREE.MeshStandardMaterial({ color: night ? "#3c465e" : "#d8d4ca", roughness: 0.84 }), [0, 0.09, -18], [0, 0, 0], false);

    // Living 3D city blocks framing left, right, and rear of the Grand Plaza!
    addShopBuilding({ x: -20, z: -18, w: 14, h: 16, d: 11, yaw: 0.42, wall: "#e8dfd4", trim: "#bab0a4", awning: "#d64c4c", sign: "KEDAI KOPI", accent: "#ff7266", seed: 1 });
    addShopBuilding({ x: 20, z: -18, w: 14, h: 16, d: 11, yaw: -0.42, wall: "#dae4ee", trim: "#a2b2c4", awning: "#2c8ac4", sign: "MART 24", accent: "#38d9ff", seed: 2 });
    addModernTower({ x: -16, z: -38, w: 18, h: 36, d: 14, yaw: 0.16, wall: "#d4dce8", band: "#92a0b4", seed: 3 });
    addModernTower({ x: 16, z: -38, w: 18, h: 38, d: 14, yaw: -0.16, wall: "#e2ded8", band: "#aaa49c", seed: 4 });
    addModernTower({ x: 0, z: -46, w: 22, h: 46, d: 14, wall: "#cad6e6", band: "#8494aa", seed: 5 });
    addSkyline(-62);

    // Ornamental plaza streetlamps, brick tree planters, and benches framing the square!
    for (const [lx, lz, dir] of [[-11, -9, 1], [11, -9, -1], [-12, -24, 1], [12, -24, -1]] as const) {
      addLamp(lx, lz, dir);
    }
    addTree(-13.5, -13.5, 0.95, true);
    addTree(13.5, -13.5, 0.95, true);
    addTree(-13.5, -28.0, 1.05, true);
    addTree(13.5, -28.0, 1.05, true);
    addBench(-10.5, -16.5, Math.PI / 2);
    addBench(10.5, -16.5, -Math.PI / 2);
  }

  // =========================================================================
  // ZONE 4: "school" — Bright Modern School Campus Courtyard!
  // =========================================================================
  if (zone === "school") {
    const grassMat = new THREE.MeshStandardMaterial({ color: night ? "#28582e" : "#5cb846", roughness: 0.9 });
    add(new THREE.BoxGeometry(100, 0.25, 24), grassMat, [0, 0.12, -22]);
    addShopBuilding({ x: 0, z: -20, w: 26, h: 18, d: 12, wall: "#f2e6d4", trim: "#c8a47e", awning: "#2b6cc4", sign: "SMA KOTA", signBg: "#1c3258", accent: "#f5d042", seed: 7 });
    addModernTower({ x: -24, z: -26, w: 14, h: 24, d: 12, yaw: 0.22, wall: "#e0dcd4", band: "#b4afa6", seed: 8 });
    addModernTower({ x: 24, z: -26, w: 14, h: 24, d: 12, yaw: -0.22, wall: "#dce4ee", band: "#a4b2c4", seed: 9 });
    addSkyline(-54);
    addLamp(-10, -10, 1);
    addLamp(10, -10, -1);
    addTree(-12, -14, 1.05, true);
    addTree(12, -14, 1.05, true);
    if (params.bench !== false) addBench(0, -4.2, 0);
  }
}
