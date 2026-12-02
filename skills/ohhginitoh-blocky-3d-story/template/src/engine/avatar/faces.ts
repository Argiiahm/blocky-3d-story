// Stylized clean anime/Roblox 2D face decals inspired by polished Roblox Shorts storytelling.
// Sleek proportional eyes with bold upper lashes, expressive brows, crisp mouths, soft blush & subtle depth.
export type Eyes = "open" | "closedWavy" | "arcs" | "hollow" | "halfLid" | "chevron" | "dots" | "lines";
export type Brows = "none" | "angry" | "worried" | "oneArch" | "cool";
export type Mouth = "smallD" | "bigD" | "frown" | "dash" | "smirk" | "grit" | "teethGrid" | "zigzag" | "smileU" | "wideU" | "o" | "scream" | "wavy";
export type FaceSpec = { eyes: Eyes; brows?: Brows; mouth: Mouth; look?: [number, number]; cheeks?: boolean; tear?: boolean; sweat?: boolean };
export type FaceOpts = { mouth?: Mouth; blink?: boolean; look?: [number, number] };

const LOCKED_MOUTHS: Mouth[] = ["scream", "grit", "teethGrid", "zigzag"];
const BLINKABLE: Eyes[] = ["open", "halfLid", "hollow", "dots"];
export const faceKey = (name: string, o?: FaceOpts) => name + (o?.mouth ?? "") + (o?.blink ? "b" : "") + (o?.look ? o.look.join(",") : "");

export const EXPRESSIONS: Record<string, FaceSpec> = {
  neutralTalk:    { eyes: "open", brows: "cool", mouth: "smallD" },
  laugh:          { eyes: "closedWavy", brows: "cool", mouth: "bigD", cheeks: true },
  bigHappy:       { eyes: "open", brows: "cool", mouth: "bigD", cheeks: true },
  angryTalk:      { eyes: "open", brows: "angry", mouth: "smallD" },
  angryFrown:     { eyes: "halfLid", brows: "angry", mouth: "frown" },
  smug:           { eyes: "halfLid", brows: "oneArch", mouth: "smirk" },
  hollowShock:    { eyes: "hollow", brows: "worried", mouth: "grit", sweat: true },
  deadpan:        { eyes: "halfLid", brows: "cool", mouth: "dash" },
  blank:          { eyes: "open", brows: "none", mouth: "dash" },
  worried:        { eyes: "open", brows: "worried", mouth: "frown", look: [0.025, 0], sweat: true },
  disgust:        { eyes: "chevron", brows: "angry", mouth: "wavy", cheeks: true },
  scream:         { eyes: "open", brows: "worried", mouth: "scream", sweat: true },
  nervous:        { eyes: "halfLid", brows: "worried", mouth: "zigzag", look: [0.03, 0], sweat: true },
  grittedAngry:   { eyes: "open", brows: "angry", mouth: "teethGrid" },
  happyArcs:      { eyes: "arcs", brows: "cool", mouth: "smileU", cheeks: true },
  dotSmile:       { eyes: "dots", brows: "cool", mouth: "wideU", cheeks: true },
  eyesClosedTalk: { eyes: "lines", brows: "cool", mouth: "smallD" },
  mouthSmall:     { eyes: "open", brows: "cool", mouth: "o" },
};

const INK = "#121318";

/** Draw crisp stylized Roblox/anime 2D face onto a transparent square canvas of side S */
export const drawFace = (g: CanvasRenderingContext2D, S: number, base: FaceSpec, opts: FaceOpts = {}) => {
  const spec: FaceSpec = { ...base };
  if (opts.mouth && !LOCKED_MOUTHS.includes(spec.mouth)) spec.mouth = opts.mouth;
  if (opts.blink && BLINKABLE.includes(spec.eyes)) spec.eyes = "lines";
  if (opts.look) spec.look = opts.look;

  const P = (u: number) => u * S;
  const line = (pts: [number, number][]) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(P(x), P(y)) : g.moveTo(P(x), P(y))));
    g.stroke();
  };

  // Soft anime cheek blush ONLY on explicitly cute/laughing/embarrassed expressions (keeps cool/neutral/smug sharp!)
  if (spec.cheeks) {
    for (const cx of [0.23, 0.77]) {
      const bl = g.createRadialGradient(P(cx), P(0.65), 0, P(cx), P(0.65), P(0.095));
      bl.addColorStop(0, "rgba(232, 102, 98, 0.28)");
      bl.addColorStop(1, "rgba(232, 102, 98, 0)");
      g.fillStyle = bl;
      g.fillRect(P(cx - 0.11), P(0.55), P(0.22), P(0.22));
    }
  }

  // Subtle sharp anime nose accent
  g.strokeStyle = "rgba(85, 48, 34, 0.34)";
  g.lineWidth = 0.013 * S;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(P(0.49), P(0.615));
  g.lineTo(P(0.505), P(0.635));
  g.stroke();

  const lw = 0.022 * S;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.lineWidth = lw;
  g.strokeStyle = INK;
  g.fillStyle = INK;

  // Sleek, sharp charismatic anime eye proportions (non-cupu, confident winged upper lash!)
  const ex = [0.345, 0.655];
  const ey = 0.52;
  const rx = 0.098;
  const ry = 0.056;
  const [lx, ly] = spec.look ?? [0, 0];

  ex.forEach((cx, i) => {
    const side = i === 0 ? -1 : 1; // -1 = viewer's left eye
    switch (spec.eyes) {
      case "open": {
        // Sharp, sleek anime MC eye: sculpted angled sclera + bold winged upper lash + subtle lower rim + crisp pinpoint shine
        const topY = ey - ry * 0.92;
        const botY = ey + ry * 0.88;
        g.save();
        g.beginPath();
        g.moveTo(P(cx - side * rx * 0.96), P(ey + ry * 0.08));
        g.quadraticCurveTo(P(cx), P(topY - ry * 0.22), P(cx + side * rx * 1.04), P(ey - ry * 0.24));
        g.quadraticCurveTo(P(cx + side * rx * 0.78), P(botY), P(cx), P(botY));
        g.quadraticCurveTo(P(cx - side * rx * 0.72), P(botY), P(cx - side * rx * 0.96), P(ey + ry * 0.08));
        g.closePath();
        g.fillStyle = "#ffffff";
        g.fill();
        g.clip();

        // Deep charcoal-slate iris with subtle cool lower catchlight crescent
        const ix = cx + lx;
        const iy = ey + ly + 0.002;
        const ig = g.createLinearGradient(P(ix), P(iy - 0.05), P(ix), P(iy + 0.05));
        ig.addColorStop(0.0, "#0c0f16");
        ig.addColorStop(0.65, "#192233");
        ig.addColorStop(1.0, "#314666");
        g.fillStyle = ig;
        g.beginPath();
        g.ellipse(P(ix), P(iy), P(0.044), P(0.048), 0, 0, Math.PI * 2);
        g.fill();
        // Dark pupil core
        g.fillStyle = "#080a0e";
        g.beginPath();
        g.arc(P(ix), P(iy), P(0.020), 0, Math.PI * 2);
        g.fill();
        // Single razor-sharp specular glint (cool anime style, not oversized baby bubbles!)
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(P(ix - 0.015), P(iy - 0.015), P(0.011), 0, Math.PI * 2);
        g.fill();
        g.restore();

        // Subtle crisp lower eyelid accent line
        g.strokeStyle = "rgba(18, 19, 24, 0.72)";
        g.lineWidth = lw * 0.65;
        g.beginPath();
        g.moveTo(P(cx - side * rx * 0.58), P(botY - 0.002));
        g.quadraticCurveTo(P(cx), P(botY + 0.006), P(cx + side * rx * 0.72), P(botY - 0.006));
        g.stroke();

        // Bold sharp winged upper eyelash bar
        g.strokeStyle = INK;
        g.lineWidth = lw * 1.85;
        g.beginPath();
        g.moveTo(P(cx - side * rx * 0.98), P(ey + ry * 0.06));
        g.quadraticCurveTo(P(cx), P(topY - ry * 0.18), P(cx + side * rx * 1.14), P(ey - ry * 0.34));
        g.stroke();
        g.lineWidth = lw;
        g.fillStyle = INK;
        break;
      }
      case "halfLid": {
        // Signature cool cold-charisma half-lidded anime MC eye (sharp straight-angled lid, sleek dark iris!)
        const lidY = ey - 0.018;
        const botY = ey + ry * 0.85;
        g.save();
        g.beginPath();
        g.moveTo(P(cx - side * rx * 0.96), P(lidY + 0.006));
        g.lineTo(P(cx + side * rx * 1.06), P(lidY - 0.010));
        g.quadraticCurveTo(P(cx + side * rx * 0.80), P(botY), P(cx), P(botY));
        g.quadraticCurveTo(P(cx - side * rx * 0.74), P(botY), P(cx - side * rx * 0.96), P(lidY + 0.006));
        g.closePath();
        g.fillStyle = "#ffffff";
        g.fill();
        g.clip();

        const ix = cx + lx;
        const iy = ey + ly + 0.010;
        const ig = g.createLinearGradient(P(ix), P(iy - 0.04), P(ix), P(iy + 0.04));
        ig.addColorStop(0.0, "#0b0e14");
        ig.addColorStop(0.65, "#192233");
        ig.addColorStop(1.0, "#334b6e");
        g.fillStyle = ig;
        g.beginPath();
        g.ellipse(P(ix), P(iy), P(0.041), P(0.042), 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#080a0e";
        g.beginPath();
        g.arc(P(ix), P(iy), P(0.018), 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(P(ix - 0.013), P(iy - 0.008), P(0.010), 0, Math.PI * 2);
        g.fill();
        g.restore();

        // Subtle crisp lower eyelid accent
        g.strokeStyle = "rgba(18, 19, 24, 0.68)";
        g.lineWidth = lw * 0.65;
        g.beginPath();
        g.moveTo(P(cx - side * rx * 0.56), P(botY - 0.002));
        g.quadraticCurveTo(P(cx), P(botY + 0.005), P(cx + side * rx * 0.70), P(botY - 0.006));
        g.stroke();

        // Sharp confident winged flat upper lid
        g.strokeStyle = INK;
        g.lineWidth = lw * 1.9;
        line([[cx - side * rx * 1.0, lidY + 0.008], [cx + side * rx * 1.14, lidY - 0.014]]);
        g.lineWidth = lw;
        g.fillStyle = INK;
        break;
      }
      case "hollow": {
        // Dramatic shock eyes: wide white eye with tiny pinpoint shocked pupil
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.ellipse(P(cx), P(ey), P(rx * 1.12), P(ry * 1.22), 0, 0, Math.PI * 2);
        g.fill();
        g.lineWidth = lw * 1.1;
        g.stroke();
        g.fillStyle = INK;
        g.beginPath();
        g.arc(P(cx + lx), P(ey + ly), P(0.022), 0, Math.PI * 2);
        g.fill();
        g.lineWidth = lw;
        break;
      }
      case "closedWavy": {
        g.lineWidth = lw * 1.3;
        g.beginPath();
        g.moveTo(P(cx - 0.08), P(ey + 0.015));
        g.quadraticCurveTo(P(cx), P(ey - 0.065), P(cx + 0.08), P(ey + 0.015));
        g.stroke();
        g.lineWidth = lw;
        break;
      }
      case "lines": {
        // Calm closed eyes (blinking / resting)
        g.lineWidth = lw * 1.35;
        g.beginPath();
        g.moveTo(P(cx - 0.075), P(ey + 0.005));
        g.quadraticCurveTo(P(cx), P(ey + 0.026), P(cx + 0.075), P(ey + 0.005));
        g.stroke();
        g.lineWidth = lw;
        break;
      }
      case "arcs": {
        g.lineWidth = lw * 1.35;
        g.beginPath();
        g.moveTo(P(cx - 0.082), P(ey + 0.02));
        g.quadraticCurveTo(P(cx), P(ey - 0.068), P(cx + 0.082), P(ey + 0.02));
        g.stroke();
        g.lineWidth = lw;
        break;
      }
      case "chevron": {
        g.lineWidth = lw * 1.35;
        line([[cx - side * 0.065, ey - 0.05], [cx + side * 0.07, ey], [cx - side * 0.065, ey + 0.05]]);
        g.lineWidth = lw;
        break;
      }
      case "dots": {
        g.fillStyle = INK;
        g.beginPath(); g.ellipse(P(cx), P(ey), P(0.032), P(0.044), 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath(); g.arc(P(cx - 0.010), P(ey - 0.015), P(0.011), 0, Math.PI * 2); g.fill();
        g.fillStyle = INK;
        break;
      }
    }

    // Crisp confident anime eyebrows sitting close & sharp above eyes
    g.strokeStyle = INK;
    g.lineWidth = lw * 1.45;
    const by = ey - ry - 0.042;
    switch (spec.brows) {
      case "cool":
        line([[cx - side * 0.085, by + 0.012], [cx + side * 0.095, by - 0.012]]);
        break;
      case "angry":
        line([[cx + side * 0.105, by - 0.028], [cx - side * 0.085, by + 0.040]]);
        break;
      case "worried":
        line([[cx + side * 0.095, by + 0.025], [cx - side * 0.075, by - 0.032]]);
        break;
      case "oneArch":
        if (i === 1) {
          g.beginPath();
          g.moveTo(P(cx - 0.085), P(by + 0.008));
          g.quadraticCurveTo(P(cx + 0.005), P(by - 0.046), P(cx + 0.095), P(by - 0.014));
          g.stroke();
        } else {
          line([[cx - 0.085, by + 0.008], [cx + 0.085, by + 0.018]]);
        }
        break;
    }
    g.lineWidth = lw;
  });

  // Optional subtle anime cheek sweat drop on shock/nervous beats
  if (spec.sweat) {
    g.save();
    g.fillStyle = "rgba(185, 232, 255, 0.92)";
    g.strokeStyle = "#3a688a";
    g.lineWidth = lw * 0.55;
    g.beginPath();
    g.moveTo(P(0.81), P(0.42));
    g.quadraticCurveTo(P(0.855), P(0.50), P(0.81), P(0.53));
    g.quadraticCurveTo(P(0.765), P(0.50), P(0.81), P(0.42));
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  // Crisp expressive mouths
  const mx = 0.5, my = 0.77;
  const openD = (w: number, h: number) => {
    g.fillStyle = "#2b1218";
    g.strokeStyle = INK;
    g.lineWidth = lw * 0.9;
    g.beginPath();
    g.moveTo(P(mx - w / 2), P(my - h / 2));
    g.lineTo(P(mx + w / 2), P(my - h / 2));
    g.quadraticCurveTo(P(mx + w / 2), P(my + h * 0.72), P(mx), P(my + h * 0.62));
    g.quadraticCurveTo(P(mx - w / 2), P(my + h * 0.72), P(mx - w / 2), P(my - h / 2));
    g.closePath();
    g.fill();
    g.stroke();
    g.save(); g.clip();
    g.fillStyle = "#ffffff"; g.fillRect(P(mx - w / 2), P(my - h / 2), P(w), P(h * 0.30));
    g.fillStyle = "#ef7d92"; g.beginPath(); g.ellipse(P(mx), P(my + h * 0.62), P(w * 0.32), P(h * 0.30), 0, 0, Math.PI * 2); g.fill();
    g.restore();
    g.fillStyle = INK;
  };

  g.strokeStyle = INK;
  g.lineWidth = lw * 1.1;
  switch (spec.mouth) {
    case "smallD": openD(0.16, 0.10); break;
    case "bigD": openD(0.26, 0.16); break;
    case "frown":
      g.beginPath(); g.moveTo(P(mx - 0.065), P(my + 0.025)); g.quadraticCurveTo(P(mx), P(my - 0.035), P(mx + 0.065), P(my + 0.025)); g.stroke();
      break;
    case "dash":
      line([[mx - 0.055, my], [mx + 0.055, my]]);
      break;
    case "wavy":
      g.beginPath(); g.moveTo(P(mx - 0.055), P(my)); g.quadraticCurveTo(P(mx - 0.02), P(my - 0.02), P(mx), P(my)); g.quadraticCurveTo(P(mx + 0.03), P(my + 0.02), P(mx + 0.055), P(my)); g.stroke();
      break;
    case "smirk":
      g.beginPath(); g.moveTo(P(mx - 0.055), P(my + 0.01)); g.quadraticCurveTo(P(mx + 0.02), P(my + 0.03), P(mx + 0.075), P(my - 0.028)); g.stroke();
      break;
    case "grit":
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(P(mx - 0.065), P(my - 0.03), P(0.13), P(0.06), P(0.018)); g.fill(); g.stroke();
      line([[mx - 0.055, my], [mx + 0.055, my]]);
      g.fillStyle = INK; break;
    case "teethGrid":
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(P(mx - 0.085), P(my - 0.042), P(0.17), P(0.084), P(0.02)); g.fill(); g.stroke();
      line([[mx - 0.085, my], [mx + 0.085, my]]);
      for (let k = -1; k <= 1; k++) line([[mx + k * 0.04, my - 0.042], [mx + k * 0.04, my + 0.042]]);
      g.fillStyle = INK; break;
    case "zigzag":
      line([[mx - 0.06, my], [mx - 0.03, my - 0.022], [mx, my + 0.014], [mx + 0.03, my - 0.022], [mx + 0.06, my]]);
      break;
    case "smileU":
      g.beginPath(); g.moveTo(P(mx - 0.06), P(my - 0.015)); g.quadraticCurveTo(P(mx), P(my + 0.048), P(mx + 0.06), P(my - 0.015)); g.stroke();
      break;
    case "wideU":
      g.beginPath(); g.moveTo(P(mx - 0.09), P(my - 0.02)); g.quadraticCurveTo(P(mx), P(my + 0.068), P(mx + 0.09), P(my - 0.02)); g.stroke();
      break;
    case "o":
      g.fillStyle = "#2b1218"; g.beginPath(); g.ellipse(P(mx), P(my), P(0.036), P(0.046), 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#ef7d92"; g.beginPath(); g.ellipse(P(mx), P(my + 0.018), P(0.02), P(0.016), 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = INK; break;
    case "scream": {
      const w = 0.34, h = 0.28, y0 = my - 0.14;
      g.fillStyle = "#2b1218";
      g.beginPath(); g.roundRect(P(mx - w / 2), P(y0), P(w), P(h), P(0.06)); g.fill(); g.stroke();
      g.save(); g.clip();
      g.fillStyle = "#ffffff"; g.fillRect(P(mx - w / 2), P(y0), P(w), P(h * 0.22));
      g.fillRect(P(mx - w / 2), P(y0 + h * 0.80), P(w), P(h * 0.20));
      g.fillStyle = "#ef7d92"; g.beginPath(); g.ellipse(P(mx), P(y0 + h * 0.72), P(w * 0.35), P(h * 0.26), 0, 0, Math.PI * 2); g.fill();
      g.restore();
      g.fillStyle = INK; break;
    }
  }
};
