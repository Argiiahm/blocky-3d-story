// Stylized Roblox-inspired clothing textures: crisp illustrated seams, collars, pockets, folds, cuffs & shoes.
import * as THREE from "three";
import { drawFace, EXPRESSIONS, faceKey, type FaceOpts } from "./faces";

export type TorsoPrint =
  | { kind: "plain"; color: string }
  | { kind: "varsity"; color: string; strip: string; trim?: string }
  | { kind: "streetJacket"; color: string; inner: string; accent: string }
  | { kind: "stripes"; color: string; color2: string; bands?: number }
  | { kind: "plaid"; color: string; color2: string }
  | { kind: "coat"; color: string; trim: string };

export type Outfit = {
  torso: TorsoPrint;
  sleeves?: { color: string; length?: number; cuff?: string };
  legs: { color: string; length?: number; shoes?: string };
  muddy?: boolean;
};

const cache = new Map<string, THREE.Texture>();
const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = cache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d")!);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    cache.set(key, t);
  }
  return t;
};

const addFabricShading = (g: CanvasRenderingContext2D, w: number, h: number) => {
  // Subtle top-down ambient volume + side edge shading so boxes read like dressed torsos, never flat stickers
  const top = g.createLinearGradient(0, 0, 0, h * 0.22);
  top.addColorStop(0, "rgba(0,0,0,0.18)");
  top.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = top;
  g.fillRect(0, 0, w, h * 0.22);

  const bot = g.createLinearGradient(0, h * 0.78, 0, h);
  bot.addColorStop(0, "rgba(0,0,0,0)");
  bot.addColorStop(1, "rgba(0,0,0,0.22)");
  g.fillStyle = bot;
  g.fillRect(0, h * 0.78, w, h * 0.22);

  const left = g.createLinearGradient(0, 0, w * 0.14, 0);
  left.addColorStop(0, "rgba(0,0,0,0.16)");
  left.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = left;
  g.fillRect(0, 0, w * 0.14, h);

  const right = g.createLinearGradient(w * 0.86, 0, w, 0);
  right.addColorStop(0, "rgba(0,0,0,0)");
  right.addColorStop(1, "rgba(0,0,0,0.16)");
  g.fillStyle = right;
  g.fillRect(w * 0.86, 0, w * 0.14, h);

  // Subtle diagonal cloth highlight fold across upper chest
  const sheen = g.createLinearGradient(w * 0.15, h * 0.1, w * 0.75, h * 0.55);
  sheen.addColorStop(0, "rgba(255,255,255,0.09)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0.03)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sheen;
  g.fillRect(0, 0, w, h);
};

const addMudSplatters = (g: CanvasRenderingContext2D, w: number, h: number) => {
  // Deterministic mud splatters & wet grime along lower half
  const spots: [number, number, number, number, number][] = [
    [0.14, 0.82, 0.12, 0.08, 0.2],
    [0.32, 0.88, 0.15, 0.09, -0.3],
    [0.58, 0.79, 0.11, 0.06, 0.4],
    [0.78, 0.86, 0.16, 0.10, -0.15],
    [0.24, 0.64, 0.07, 0.04, 0.5],
    [0.70, 0.58, 0.08, 0.05, -0.4],
    [0.46, 0.92, 0.14, 0.07, 0.1],
    [0.86, 0.72, 0.06, 0.05, 0.2],
  ];
  g.save();
  for (const [ux, uy, rx, ry, rot] of spots) {
    g.fillStyle = "rgba(42, 30, 20, 0.58)";
    g.beginPath();
    g.ellipse(ux * w, uy * h, rx * w, ry * h, rot, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(26, 18, 12, 0.45)";
    g.beginPath();
    g.ellipse((ux + 0.015) * w, (uy + 0.01) * h, rx * w * 0.55, ry * h * 0.55, rot, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
};

const hem = (g: CanvasRenderingContext2D, S: number, trim: string, u0 = 0, u1 = 1) => {
  g.fillStyle = "rgba(0,0,0,0.22)";
  g.fillRect(u0 * S, 0.905 * S, (u1 - u0) * S, 0.095 * S);
  g.fillStyle = trim;
  g.fillRect(u0 * S, 0.932 * S, (u1 - u0) * S, 0.014 * S);
  g.fillRect(u0 * S, 0.966 * S, (u1 - u0) * S, 0.014 * S);
};

const body = (g: CanvasRenderingContext2D, S: number, p: TorsoPrint) => {
  g.fillStyle = p.color;
  g.fillRect(0, 0, S, S);
  if (p.kind === "stripes") {
    const n = p.bands ?? 7;
    g.fillStyle = p.color2;
    for (let i = 0; i < n; i++) g.fillRect(0, ((i * 2 + 1) / (n * 2)) * S, S, S / (n * 2));
  }
  if (p.kind === "plaid") {
    g.fillStyle = p.color2;
    g.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) {
      g.fillRect(((i * 2 + 1) / 8) * S, 0, S / 8, S);
      g.fillRect(0, ((i * 2 + 1) / 8) * S, S, S / 8);
    }
    g.globalAlpha = 1;
  }
};

/** torso front (2x2 studs, crisp 1024x1024 resolution) */
export const torsoFront = (p: TorsoPrint, muddy = false) =>
  tex("tf3" + JSON.stringify(p) + (muddy ? "m" : ""), 1024, 1024, (g) => {
    const S = 1024;
    body(g, S, p);
    const dark = "rgba(0,0,0,0.34)";
    const light = "rgba(255,255,255,0.22)";

    if (p.kind === "streetJacket") {
      // Badass layered dark streetwear/techwear bomber jacket: structured panels, graphic inner hoodie, chest buckle strap, silver zippers & hardware!
      // Dark layered inner shirt/hoodie center panel
      g.fillStyle = p.inner;
      g.fillRect(0.34 * S, 0, 0.32 * S, S);
      // Soft depth shadow along inner edges where open jacket lapels overlap the inner tee
      const inL = g.createLinearGradient(0.34 * S, 0, 0.41 * S, 0);
      inL.addColorStop(0, "rgba(0,0,0,0.48)"); inL.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = inL; g.fillRect(0.34 * S, 0, 0.07 * S, S);
      const inR = g.createLinearGradient(0.59 * S, 0, 0.66 * S, 0);
      inR.addColorStop(0, "rgba(0,0,0,0)"); inR.addColorStop(1, "rgba(0,0,0,0.48)");
      g.fillStyle = inR; g.fillRect(0.59 * S, 0, 0.07 * S, S);

      // Clean crew neck shadow + cool minimalist streetwear diamond/slash graphic on inner chest
      g.fillStyle = "rgba(0,0,0,0.34)";
      g.beginPath(); g.arc(0.5 * S, 0.01 * S, 0.14 * S, 0, Math.PI); g.fill();
      // Minimalist crisp geometric streetwear emblem
      g.save();
      g.translate(0.5 * S, 0.38 * S);
      g.strokeStyle = "rgba(255,255,255,0.82)";
      g.lineWidth = 0.014 * S;
      g.beginPath();
      g.moveTo(0, -0.075 * S); g.lineTo(0.068 * S, 0); g.lineTo(0, 0.075 * S); g.lineTo(-0.068 * S, 0); g.closePath();
      g.stroke();
      g.fillStyle = p.accent;
      g.fillRect(-0.085 * S, -0.008 * S, 0.17 * S, 0.016 * S);
      g.fillStyle = "rgba(255,255,255,0.45)";
      g.fillRect(-0.055 * S, 0.105 * S, 0.11 * S, 0.012 * S);
      g.restore();

      // Structured matte-graphite shoulder yoke panels (breaks flat black rectangle!)
      g.fillStyle = "rgba(255,255,255,0.06)";
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0.34 * S, 0); g.lineTo(0.34 * S, 0.24 * S); g.lineTo(0, 0.20 * S); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(S, 0); g.lineTo(0.66 * S, 0); g.lineTo(0.66 * S, 0.24 * S); g.lineTo(S, 0.20 * S); g.closePath(); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.16)";
      g.lineWidth = 0.007 * S;
      g.beginPath();
      g.moveTo(0, 0.20 * S); g.lineTo(0.34 * S, 0.24 * S);
      g.moveTo(S, 0.20 * S); g.lineTo(0.66 * S, 0.24 * S);
      g.stroke();

      // Sleek open jacket lapels + heavy metallic silver zipper rails + zipper pull tab
      g.fillStyle = "#b8c4d4";
      g.fillRect(0.326 * S, 0, 0.018 * S, 0.90 * S);
      g.fillRect(0.656 * S, 0, 0.018 * S, 0.90 * S);
      g.fillStyle = "#12151c";
      for (let y = 0.02; y < 0.89; y += 0.020) {
        g.fillRect(0.331 * S, y * S, 0.008 * S, 0.007 * S);
        g.fillRect(0.661 * S, y * S, 0.008 * S, 0.007 * S);
      }
      // Metallic zipper slider pull on left rail
      g.fillStyle = "#e2eaf4";
      g.fillRect(0.320 * S, 0.56 * S, 0.028 * S, 0.052 * S);

      // Tactical techwear chest flap pocket + glowing accent pull strap on right panel
      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(0.71 * S, 0.29 * S, 0.22 * S, 0.16 * S);
      g.strokeStyle = "rgba(255,255,255,0.18)";
      g.lineWidth = 0.006 * S;
      g.strokeRect(0.71 * S, 0.29 * S, 0.22 * S, 0.16 * S);
      g.fillStyle = p.accent;
      g.fillRect(0.73 * S, 0.315 * S, 0.12 * S, 0.022 * S);
      // Hanging techwear strap ribbon below pocket
      g.fillStyle = "#0b0d12";
      g.fillRect(0.84 * S, 0.45 * S, 0.032 * S, 0.14 * S);
      g.fillStyle = p.accent;
      g.fillRect(0.84 * S, 0.55 * S, 0.032 * S, 0.024 * S);

      // Diagonal techwear buckle strap on left chest panel
      g.fillStyle = "#0a0c11";
      g.fillRect(0.06 * S, 0.33 * S, 0.25 * S, 0.044 * S);
      g.fillStyle = "#c8d4e4";
      g.fillRect(0.14 * S, 0.32 * S, 0.065 * S, 0.064 * S);
      g.fillStyle = "#151922";
      g.fillRect(0.158 * S, 0.334 * S, 0.028 * S, 0.036 * S);

      // Angled zippered techwear hand pockets
      for (const [u, lean] of [[0.15, 1], [0.85, -1]] as const) {
        g.save();
        g.translate(u * S, 0.72 * S);
        g.rotate((lean * 12 * Math.PI) / 180);
        g.fillStyle = "rgba(0,0,0,0.58)";
        g.fillRect(-0.024 * S, -0.14 * S, 0.048 * S, 0.28 * S);
        g.fillStyle = "#c8d2de";
        g.fillRect(-0.007 * S, -0.125 * S, 0.014 * S, 0.25 * S);
        g.restore();
      }

      // Structured ribbed bottom waistband hem with crisp accent piping
      g.fillStyle = "rgba(0,0,0,0.45)";
      g.fillRect(0, 0.895 * S, 0.34 * S, 0.105 * S);
      g.fillRect(0.66 * S, 0.895 * S, 0.34 * S, 0.105 * S);
      g.fillStyle = p.accent;
      g.fillRect(0, 0.916 * S, 0.34 * S, 0.012 * S);
      g.fillRect(0.66 * S, 0.916 * S, 0.34 * S, 0.012 * S);
      // Subtle metallic belt buckle peeking at inner shirt waist
      g.fillStyle = "#0c0e14";
      g.fillRect(0.34 * S, 0.91 * S, 0.32 * S, 0.08 * S);
      g.fillStyle = "#cfd8e6";
      g.fillRect(0.455 * S, 0.915 * S, 0.09 * S, 0.07 * S);
      g.fillStyle = "#181c24";
      g.fillRect(0.475 * S, 0.93 * S, 0.05 * S, 0.04 * S);
    }

    if (p.kind === "plain") {
      // Stylized hoodie / work jacket: hood collar, drawstrings, kangaroo pocket, stitched hem
      g.fillStyle = dark;
      g.beginPath();
      g.arc(0.5 * S, 0.02 * S, 0.22 * S, 0, Math.PI);
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.65)";
      g.lineWidth = 0.014 * S;
      g.lineCap = "round";
      for (const sx of [-1, 1]) {
        g.beginPath();
        g.moveTo((0.5 + sx * 0.07) * S, 0.14 * S);
        g.lineTo((0.5 + sx * 0.085) * S, 0.38 * S);
        g.stroke();
        g.fillStyle = "#e6e2da";
        g.fillRect((0.5 + sx * 0.085 - 0.012) * S, 0.37 * S, 0.024 * S, 0.04 * S);
      }
      // Front kangaroo pocket
      g.fillStyle = "rgba(0,0,0,0.14)";
      g.beginPath();
      g.moveTo(0.24 * S, 0.62 * S);
      g.lineTo(0.76 * S, 0.62 * S);
      g.lineTo(0.84 * S, 0.88 * S);
      g.lineTo(0.16 * S, 0.88 * S);
      g.closePath();
      g.fill();
      g.strokeStyle = dark;
      g.lineWidth = 0.012 * S;
      g.stroke();
      // Ribbed bottom hem
      g.fillStyle = "rgba(0,0,0,0.20)";
      g.fillRect(0, 0.90 * S, S, 0.10 * S);
      g.strokeStyle = "rgba(0,0,0,0.18)";
      g.lineWidth = 0.008 * S;
      for (let x = 0.06; x < 1; x += 0.06) {
        g.beginPath(); g.moveTo(x * S, 0.90 * S); g.lineTo(x * S, S); g.stroke();
      }
    }

    if (p.kind === "varsity") {
      // Detailed open work/varsity jacket over inner graphic shirt
      const trim = p.trim ?? "#f2efec";
      // Inner shirt panel
      g.fillStyle = p.strip;
      g.fillRect(0.36 * S, 0, 0.28 * S, S);
      // Crew neck collar on inner shirt
      g.fillStyle = "rgba(0,0,0,0.16)";
      g.beginPath(); g.arc(0.5 * S, 0.02 * S, 0.14 * S, 0, Math.PI); g.fill();
      // Subtle graphic stripe on inner shirt
      g.fillStyle = trim;
      g.globalAlpha = 0.22;
      g.fillRect(0.38 * S, 0.24 * S, 0.24 * S, 0.08 * S);
      g.globalAlpha = 1;
      // Jacket collar & inner lapels
      g.fillStyle = trim;
      g.fillRect(0.32 * S, 0, 0.045 * S, S);
      g.fillRect(0.635 * S, 0, 0.045 * S, S);
      g.strokeStyle = dark;
      g.lineWidth = 0.012 * S;
      g.beginPath(); g.moveTo(0.365 * S, 0); g.lineTo(0.365 * S, S); g.moveTo(0.635 * S, 0); g.lineTo(0.635 * S, S); g.stroke();
      // Metallic snap buttons along placket
      for (const v of [0.12, 0.29, 0.46, 0.63, 0.80]) {
        g.fillStyle = "#e8eef2";
        g.beginPath(); g.arc(0.342 * S, v * S, 0.016 * S, 0, Math.PI * 2); g.fill();
        g.strokeStyle = dark; g.lineWidth = 0.006 * S; g.stroke();
      }
      // Chest work patch on left chest
      g.fillStyle = trim;
      g.fillRect(0.71 * S, 0.18 * S, 0.18 * S, 0.12 * S);
      g.fillStyle = p.strip;
      g.fillRect(0.735 * S, 0.22 * S, 0.13 * S, 0.03 * S);
      // Slanted welt pockets with crisp piping
      for (const [u, lean] of [[0.15, 1], [0.85, -1]] as const) {
        g.save();
        g.translate(u * S, 0.70 * S);
        g.rotate((lean * 10 * Math.PI) / 180);
        g.fillStyle = dark;
        g.fillRect(-0.02 * S, -0.13 * S, 0.04 * S, 0.26 * S);
        g.fillStyle = trim;
        g.fillRect(-0.01 * S, -0.12 * S, 0.02 * S, 0.24 * S);
        g.restore();
      }
      hem(g, S, p.strip, 0, 0.36);
      hem(g, S, p.strip, 0.64, 1);
    }

    if (p.kind === "stripes") {
      // Cozy V-neck cardigan over collared shirt + buttons + pockets
      g.fillStyle = "#f4f1ea";
      g.beginPath();
      g.moveTo(0.36 * S, 0); g.lineTo(0.64 * S, 0); g.lineTo(0.5 * S, 0.26 * S); g.closePath();
      g.fill();
      // Cardigan placket
      g.fillStyle = p.color;
      g.fillRect(0.46 * S, 0.24 * S, 0.08 * S, 0.76 * S);
      g.strokeStyle = dark;
      g.lineWidth = 0.014 * S;
      g.beginPath();
      g.moveTo(0.36 * S, 0); g.lineTo(0.5 * S, 0.26 * S); g.lineTo(0.64 * S, 0);
      g.moveTo(0.5 * S, 0.26 * S); g.lineTo(0.5 * S, S);
      g.stroke();
      for (const v of [0.36, 0.52, 0.68, 0.84]) {
        g.fillStyle = "#e8dfc8";
        g.beginPath(); g.arc(0.5 * S, v * S, 0.02 * S, 0, Math.PI * 2); g.fill();
        g.strokeStyle = dark; g.lineWidth = 0.006 * S; g.stroke();
      }
      // Patch pockets
      for (const u of [0.10, 0.68]) {
        g.fillStyle = p.color;
        g.fillRect(u * S, 0.68 * S, 0.22 * S, 0.20 * S);
        g.strokeStyle = dark; g.lineWidth = 0.012 * S;
        g.strokeRect(u * S, 0.68 * S, 0.22 * S, 0.20 * S);
      }
      g.fillStyle = dark;
      g.fillRect(0, 0.92 * S, S, 0.08 * S);
    }

    if (p.kind === "plaid") {
      // City guard structured uniform jacket: shoulder epaulets, chest badge, collar, utility belt
      g.fillStyle = "rgba(0,0,0,0.28)";
      g.fillRect(0, 0, 0.22 * S, 0.08 * S);
      g.fillRect(0.78 * S, 0, 0.22 * S, 0.08 * S);
      // Collar
      g.fillStyle = "rgba(18,24,36,0.85)";
      g.beginPath();
      g.moveTo(0.30 * S, 0); g.lineTo(0.5 * S, 0.18 * S); g.lineTo(0.70 * S, 0); g.closePath();
      g.fill();
      // Center zip line
      g.strokeStyle = "rgba(12,16,24,0.8)";
      g.lineWidth = 0.018 * S;
      g.beginPath(); g.moveTo(0.5 * S, 0.18 * S); g.lineTo(0.5 * S, S); g.stroke();
      // Guard chest pockets & gold shield badge
      for (const u of [0.10, 0.68]) {
        g.fillStyle = "rgba(0,0,0,0.18)";
        g.fillRect(u * S, 0.26 * S, 0.22 * S, 0.19 * S);
        g.strokeStyle = dark; g.lineWidth = 0.01 * S;
        g.strokeRect(u * S, 0.26 * S, 0.22 * S, 0.19 * S);
        g.fillStyle = "rgba(255,255,255,0.12)";
        g.fillRect(u * S, 0.26 * S, 0.22 * S, 0.055 * S);
      }
      // Gold badge on right chest
      g.fillStyle = "#e6bc55";
      g.beginPath();
      g.moveTo(0.79 * S, 0.20 * S); g.lineTo(0.85 * S, 0.23 * S); g.lineTo(0.83 * S, 0.30 * S); g.lineTo(0.79 * S, 0.33 * S); g.lineTo(0.75 * S, 0.30 * S); g.lineTo(0.73 * S, 0.23 * S); g.closePath();
      g.fill();
      // Tactical utility belt + metallic buckle
      g.fillStyle = "#181d26";
      g.fillRect(0, 0.72 * S, S, 0.11 * S);
      g.fillStyle = "#c8ccd4";
      g.fillRect(0.43 * S, 0.71 * S, 0.14 * S, 0.13 * S);
      g.fillStyle = "#181d26";
      g.fillRect(0.465 * S, 0.74 * S, 0.07 * S, 0.07 * S);
    }

    if (p.kind === "coat") {
      // Luxury tailored coat: crisp white shirt V, silk cravat/tie, wide lapels with gold trim, double-breasted buttons, belt
      g.fillStyle = "#f8f6f0";
      g.beginPath(); g.moveTo(0.33 * S, 0); g.lineTo(0.67 * S, 0); g.lineTo(0.5 * S, 0.34 * S); g.closePath(); g.fill();
      // Gold/accent cravat inside collar
      g.fillStyle = p.trim;
      g.beginPath(); g.moveTo(0.45 * S, 0.04 * S); g.lineTo(0.55 * S, 0.04 * S); g.lineTo(0.525 * S, 0.28 * S); g.lineTo(0.5 * S, 0.33 * S); g.lineTo(0.475 * S, 0.28 * S); g.closePath(); g.fill();
      // Broad tailored lapels
      g.fillStyle = light;
      g.beginPath(); g.moveTo(0.5 * S, 0.34 * S); g.lineTo(0.18 * S, 0); g.lineTo(0.35 * S, 0); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0.5 * S, 0.34 * S); g.lineTo(0.82 * S, 0); g.lineTo(0.65 * S, 0); g.closePath(); g.fill();
      g.strokeStyle = p.trim;
      g.lineWidth = 0.018 * S;
      g.beginPath(); g.moveTo(0.18 * S, 0); g.lineTo(0.5 * S, 0.34 * S); g.lineTo(0.82 * S, 0); g.stroke();
      g.strokeStyle = dark;
      g.lineWidth = 0.012 * S;
      g.beginPath(); g.moveTo(0.5 * S, 0.34 * S); g.lineTo(0.5 * S, S); g.stroke();
      // Double-breasted gold buttons
      for (const v of [0.42, 0.54, 0.78, 0.89]) {
        for (const u of [0.39, 0.61]) {
          g.fillStyle = p.trim;
          g.beginPath(); g.arc(u * S, v * S, 0.023 * S, 0, Math.PI * 2); g.fill();
          g.strokeStyle = dark; g.lineWidth = 0.006 * S; g.stroke();
        }
      }
      // Tailored sash belt & ornate gold buckle
      g.fillStyle = "rgba(25,20,30,0.42)";
      g.fillRect(0, 0.61 * S, S, 0.095 * S);
      g.fillStyle = p.trim;
      g.fillRect(0, 0.61 * S, S, 0.014 * S);
      g.fillRect(0, 0.692 * S, S, 0.014 * S);
      g.fillRect(0.425 * S, 0.595 * S, 0.15 * S, 0.125 * S);
      g.fillStyle = p.color;
      g.fillRect(0.46 * S, 0.625 * S, 0.08 * S, 0.065 * S);
      // Flap pockets with gold piping
      for (const u of [0.09, 0.69]) {
        g.fillStyle = "rgba(0,0,0,0.12)";
        g.fillRect(u * S, 0.76 * S, 0.22 * S, 0.16 * S);
        g.strokeStyle = dark; g.lineWidth = 0.01 * S;
        g.strokeRect(u * S, 0.76 * S, 0.22 * S, 0.16 * S);
        g.fillStyle = p.trim;
        g.fillRect(u * S, 0.76 * S, 0.22 * S, 0.022 * S);
      }
    }

    addFabricShading(g, S, S);
    if (muddy) addMudSplatters(g, S, S);
  });

export const torsoSide = (p: TorsoPrint, muddy = false) =>
  tex("ts2" + JSON.stringify(p) + (muddy ? "m" : ""), 256, 256, (g) => {
    body(g, 256, p);
    if (p.kind === "varsity") hem(g, 256, p.strip);
    if (p.kind === "coat") {
      g.fillStyle = "rgba(25,20,30,0.42)"; g.fillRect(0, 0.61 * 256, 256, 0.095 * 256);
      g.fillStyle = p.trim; g.fillRect(0, 0.61 * 256, 256, 4); g.fillRect(0, 0.695 * 256, 256, 4);
    }
    if (p.kind === "plaid") {
      g.fillStyle = "#181d26"; g.fillRect(0, 0.72 * 256, 256, 0.11 * 256);
    }
    addFabricShading(g, 256, 256);
    if (muddy) addMudSplatters(g, 256, 256);
  });

/** one arm side face (1x2 studs, v = 0 at the shoulder) */
export const armSide = (o: Outfit, skin: string) => {
  const s = o.sleeves ?? { color: o.torso.color };
  const trim = o.torso.kind === "coat" ? o.torso.trim : undefined;
  return tex("as2" + JSON.stringify(s) + skin + (trim ?? "") + (o.muddy ? "m" : ""), 128, 256, (g) => {
    const len = s.length ?? 1;
    g.fillStyle = skin; g.fillRect(0, 0, 128, 256);
    g.fillStyle = s.color; g.fillRect(0, 0, 128, 256 * len);
    // Subtle shoulder seam + elbow crease shading
    g.fillStyle = "rgba(0,0,0,0.16)";
    g.fillRect(0, 256 * 0.48, 128, 8);
    g.fillStyle = "rgba(255,255,255,0.10)";
    g.fillRect(0, 0, 128, 16);
    if (s.cuff) {
      g.fillStyle = s.cuff; g.fillRect(0, 256 * 0.85, 128, 256 * 0.15);
      g.fillStyle = "#e8eef2"; g.fillRect(0, 256 * 0.885, 128, 5); g.fillRect(0, 256 * 0.935, 128, 5);
    } else if (trim && len >= 0.9) {
      // Gold luxury cuff band on coats
      g.fillStyle = trim; g.fillRect(0, 256 * 0.86, 128, 12);
      g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, 256 * 0.91, 128, 256 * 0.09);
    } else if (len >= 0.9) {
      g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, 256 * 0.88, 128, 256 * 0.12);
    }
    addFabricShading(g, 128, 256);
    if (o.muddy) addMudSplatters(g, 128, 256);
  });
};

/** one leg side face (1x2 studs, v = 0 at the hip) */
export const legSide = (o: Outfit, skin: string) =>
  tex("ls2" + JSON.stringify(o.legs) + skin + (o.muddy ? "m" : ""), 128, 256, (g) => {
    const len = o.legs.length ?? 1;
    g.fillStyle = skin; g.fillRect(0, 0, 128, 256);
    g.fillStyle = o.legs.color; g.fillRect(0, 0, 128, 256 * len);
    // Waistband, pocket seam, knee crease & trouser cuff
    g.fillStyle = "rgba(0,0,0,0.24)"; g.fillRect(0, 0, 128, 18);
    g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(0, 256 * 0.44, 128, 10);
    g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, 256 * 0.48, 128, 8);
    // Crisp boots/sneakers with tongue, laces & contrast sole
    const shoe = o.legs.shoes ?? "#0c0a0e";
    g.fillStyle = shoe; g.fillRect(0, 256 * 0.82, 128, 256 * 0.18);
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.fillRect(36, 256 * 0.85, 56, 5);
    g.fillRect(36, 256 * 0.89, 56, 5);
    g.fillStyle = "#d8dce2"; g.fillRect(0, 256 * 0.955, 128, 256 * 0.045);
    addFabricShading(g, 128, 256);
    if (o.muddy) addMudSplatters(g, 128, 256);
  });

export type OverheadMark = { text: string; color: string; color2?: string; glow?: number; smudge?: boolean };

/** Floating colorful glowing number badge rendered onto a crisp transparent Sprite texture */
export const overheadTexture = (mark: OverheadMark) =>
  tex("ov" + JSON.stringify(mark), 512, 512, (g) => {
    const S = 512;
    const cx = S * 0.5, cy = S * 0.52;
    const glow = mark.glow ?? 1;
    const c1 = mark.color;
    const c2 = mark.color2 ?? mark.color;

    g.clearRect(0, 0, S, S);
    g.save();

    // Soft colorful aura halo behind the floating number
    if (glow > 0.2) {
      const r = S * (0.34 + Math.min(0.14, glow * 0.05));
      const rad = g.createRadialGradient(cx, cy, S * 0.06, cx, cy, r);
      rad.addColorStop(0, c1);
      rad.addColorStop(0.45, c2);
      rad.addColorStop(1, "rgba(0,0,0,0)");
      g.globalAlpha = mark.smudge ? 0.18 : Math.min(0.75, 0.25 + glow * 0.22);
      g.fillStyle = rad;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
    }

    // Crisp pill/ring frame accents for high-tier numbers (optional subtle glow ring)
    g.globalAlpha = 1;
    const fontSize = mark.text.length >= 2 ? 250 : 280;
    g.font = `900 ${fontSize}px "Poppins", "Arial Black", sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";

    // Outer neon colored glow stroke
    if (!mark.smudge && glow > 0.5) {
      g.save();
      g.shadowColor = c1;
      g.shadowBlur = Math.round(28 + glow * 16);
      g.strokeStyle = c1;
      g.lineWidth = 26;
      g.strokeText(mark.text, cx, cy);
      g.restore();
    }

    // Thick dark ink outline for effortless readability against bright blue sky AND dark night sky
    g.lineWidth = 34;
    g.strokeStyle = "#12131c";
    g.strokeText(mark.text, cx, cy);

    // Rich vertical colorful gradient fill
    const grad = g.createLinearGradient(0, cy - fontSize * 0.45, 0, cy + fontSize * 0.45);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.24, c1);
    grad.addColorStop(1, c2);
    g.fillStyle = grad;
    g.globalAlpha = mark.smudge ? 0.45 : 1.0;
    g.fillText(mark.text, cx, cy);

    // Crisp specular white inner rim highlight
    if (!mark.smudge) {
      g.lineWidth = 5;
      g.strokeStyle = "rgba(255,255,255,0.65)";
      g.strokeText(mark.text, cx, cy);
    }

    // If covered in black oil (climax beat), smear dark oil streaks across the dimmed number
    if (mark.smudge) {
      g.globalAlpha = 0.92;
      g.fillStyle = "#111318";
      g.beginPath(); g.ellipse(cx, cy, S * 0.34, S * 0.14, -0.22, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 35, cy + 40, S * 0.24, S * 0.10, 0.28, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#2b303a";
      g.lineWidth = 8;
      g.beginPath(); g.moveTo(cx - 120, cy - 20); g.quadraticCurveTo(cx, cy + 10, cx + 130, cy - 35); g.stroke();
    }

    g.restore();
  });

/**
 * Head texture: wraps the full 360 degrees (u = 0.5 is the front), skin colour with the face decal projected onto the
 * front half so that it looks like the flat drawing when seen from the front (x_projected = sin(angle)).
 */
export const headTexture = (skin: string, expression: string, opts?: FaceOpts) =>
  tex("hd2" + skin + faceKey(expression, opts), 1024, 512, (g) => {
    const spec = EXPRESSIONS[expression];
    if (!spec) throw new Error(`unknown expression "${expression}". Known: ${Object.keys(EXPRESSIONS).join(", ")}`);
    g.fillStyle = skin; g.fillRect(0, 0, 1024, 512);
    // depth painted into the skin: darker toward the sides and back, a shadow under the hairline and under the chin
    for (let x = 0; x < 1024; x += 4) { const ang = Math.abs((x / 1024 - 0.5) * Math.PI * 2), k = Math.min(1, Math.max(0, (ang - 0.75) / 1.3)); g.fillStyle = `rgba(70,30,22,${(0.3 * k * k).toFixed(3)})`; g.fillRect(x, 0, 4, 512); }
    const top = g.createLinearGradient(0, 0, 0, 150); top.addColorStop(0, "rgba(60,25,18,0.34)"); top.addColorStop(1, "rgba(60,25,18,0)"); g.fillStyle = top; g.fillRect(0, 0, 1024, 150);
    const chin = g.createLinearGradient(0, 430, 0, 512); chin.addColorStop(0, "rgba(60,25,18,0)"); chin.addColorStop(1, "rgba(60,25,18,0.36)"); g.fillStyle = chin; g.fillRect(0, 430, 1024, 82);
    const F = 512, face = document.createElement("canvas");
    face.width = face.height = F;
    drawFace(face.getContext("2d")!, F, spec, opts);
    for (let x = 0; x < 1024; x++) {
      const ang = (x / 1024 - 0.5) * Math.PI * 2;
      if (Math.abs(ang) > 1.4) continue;
      const sx = (0.5 + Math.sin(ang) / 2) * F;
      g.drawImage(face, sx, 0, 1, F, x, 0, 1, 512);
    }
  });
