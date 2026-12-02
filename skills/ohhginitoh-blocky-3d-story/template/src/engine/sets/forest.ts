// SET F — lush blocky jungle / forest clearing with mossy ground, towering multi-tier canopy trees,
// hanging vines, ferns, mossy boulders, and optional ancient stepped stone temple / gate & torches.
// Pure deterministic function of params + seed (no Math.random).
import * as THREE from "three";
import { rng } from "../core/rng";
import { makeRng } from "../tex/pocRng";
import { noiseCanvas, scatterStrokes, toTexture } from "../tex/textures";
import { groundRelief, rubbleMaterial } from "../tex/relief";
import { vfx, type Vfx } from "../vfx";

export type ForestParams = {
  mode: "trail" | "temple" | "gate";
  seed: number;
  treeCount: number;
  clearingRadius: number;
  torches: boolean;
  throne: boolean;
  ground: { dark: string; light: string; moss: string; repeat: number };
  foliage: [string, string, string];
  bark: { dark: string; light: string };
  stone: { dark: string; light: string };
};

export const FOREST_DEFAULTS: ForestParams = {
  mode: "trail",
  seed: 17,
  treeCount: 84,
  clearingRadius: 15,
  torches: false,
  throne: false,
  ground: { dark: "#3a6630", light: "#6ca04c", moss: "#8cc45a", repeat: 34 },
  foliage: ["#3c8f46", "#52ab52", "#6ec45c"],
  bark: { dark: "#5c4230", light: "#8a684a" },
  stone: { dark: "#6e7a68", light: "#a6b29a" },
};

export function buildForest(scene: THREE.Scene, p: ForestParams, shotSeed: number): Vfx[] {
  const r = rng(p.seed * 97 + 13);

  // 1. Lush mossy forest floor with grass/fern strokes & relief
  const gc = noiseCanvas({
    size: 1024, seed: p.seed + 5, dark: p.ground.dark, light: p.ground.light,
    baseCells: 26, octaves: 5, contrast: 1.5, grain: 0.35,
  });
  scatterStrokes(gc, makeRng(p.seed + 19), 1100, p.ground.moss, [24, 90], [1.4, 3.0], [0.32, 0.82]);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(700, 700),
    groundRelief(gc, p.seed + 31, { repeat: [p.ground.repeat, p.ground.repeat], strength: 2.4, roughness: 0.96, cells: 64 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Textured bark & foliage materials
  const barkTex = toTexture(
    noiseCanvas({ size: 256, seed: 41, dark: p.bark.dark, light: p.bark.light, baseCells: 8, octaves: 4, contrast: 1.5, grain: 0.28 }),
    [1, 3],
  );
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.95 });
  const leafMats = p.foliage.map((col, idx) => {
    const tex = toTexture(
      noiseCanvas({ size: 256, seed: 53 + idx * 11, dark: "#133618", light: col, baseCells: 12, octaves: 4, contrast: 1.35, grain: 0.25 }),
      [2, 2],
    );
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 });
  });
  const vineMat = new THREE.MeshStandardMaterial({ color: "#2d6e2e", roughness: 0.9 });
  const fernMat = new THREE.MeshStandardMaterial({ color: "#4e8e38", roughness: 0.85 });
  const dirtMat = new THREE.MeshStandardMaterial({
    map: toTexture(noiseCanvas({ size: 512, seed: 67, dark: "#4a3826", light: "#7a5e40", baseCells: 18, octaves: 4, contrast: 1.3, grain: 0.3 }), [2, 16]),
    roughness: 0.98,
  });
  const stoneMat = rubbleMaterial({
    seed: p.seed + 71, light: p.stone.light, dark: p.stone.dark, mortar: "#222c1e",
    repeat: [6, 3], strength: 5.0, variation: 1.5, grain: 0.45,
    courses: { rows: 14, width: [4, 9], rowVar: 0.4, joint: 0.12, round: 0.12, wobble: 0.25 },
  }).material;
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: "#c99b2e", roughness: 0.45, metalness: 0.35 });

  // Path strip for trail / gate modes
  if (p.mode === "trail" || p.mode === "gate") {
    const path = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 95), dirtMat);
    path.position.set(0, 0.03, -24);
    path.receiveShadow = true;
    scene.add(path);
  }

  const flameSpots: [number, number, number][] = [];

  // 2. Temple courtyard / stepped ziggurat / mossy columns / altar
  if (p.mode === "temple") {
    // Mossy stone courtyard floor slab
    const plazaMat = rubbleMaterial({
      seed: p.seed + 83, light: "#6f7a62", dark: "#4a5442", mortar: "#263320",
      repeat: [10, 10], strength: 3.4, variation: 1.3, grain: 0.35,
      courses: { rows: 20, width: [4, 7], rowVar: 0.2, joint: 0.1, round: 0.08, wobble: 0.15 },
    }).material;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.14, 38), plazaMat);
    floor.position.set(0, 0.07, -6);
    floor.receiveShadow = true;
    scene.add(floor);

    // Stepped ancient Amazon stone temple ziggurat in background (z = -27)
    const tiers: [number, number, number, number][] = [
      [34, 4.5, 16, 2.25],
      [25, 4.5, 13, 6.75],
      [16, 4.2, 10, 11.1],
      [9.5, 4.2, 7.5, 15.3],
    ];
    for (const [w, h, d, y] of tiers) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
      m.position.set(0, y, -28);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
      // Mossy vine cap lip on each tier
      const mossLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.35, d + 0.3), leafMats[1]);
      mossLip.position.set(0, y + h / 2, -28);
      scene.add(mossLip);
    }
    // Central stone staircase descending to plaza
    for (let s = 0; s < 10; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.3, 1.8), stoneMat);
      step.position.set(0, 0.65 + s * 1.15, -14.2 - s * 1.1);
      step.castShadow = true;
      step.receiveShadow = true;
      scene.add(step);
    }
    // Sculpted carved stone-and-gold shrine lintel atop temple
    const shrineFrame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.0, 1.0), stoneMat);
    shrineFrame.position.set(0, 15.4, -24.0);
    const shrineBand = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 1.2), goldTrimMat);
    shrineBand.position.set(0, 17.0, -24.0);
    scene.add(shrineFrame, shrineBand);

    // Mossy stone pillars & brazier pedestals framing the plaza
    for (const [px, pz] of [[-12, -14], [12, -14], [-12, -4], [12, -4], [-12, 5], [12, 5]] as [number, number][]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.2, 2.2), stoneMat);
      pil.position.set(px, 3.6, pz);
      pil.castShadow = true;
      pil.receiveShadow = true;
      scene.add(pil);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.6, 2.7), stoneMat);
      cap.position.set(px, 7.4, pz);
      scene.add(cap);
      if (p.torches && pz >= -14 && pz <= -4) {
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.55, 0.8, 8), new THREE.MeshStandardMaterial({ color: "#2c2824", roughness: 0.6 }));
        bowl.position.set(px, 8.0, pz);
        scene.add(bowl);
        flameSpots.push([px, 8.5, pz]);
      }
    }

    // Center temple altar / fire torch stand (for mosquito spray fireball gag!)
    const altar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 2.4), stoneMat);
    altar.position.set(4.2, 1.2, -7.2);
    altar.castShadow = true;
    altar.receiveShadow = true;
    scene.add(altar);
    const altarBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.5, 0.7, 8), new THREE.MeshStandardMaterial({ color: "#2b2420", roughness: 0.6 }));
    altarBowl.position.set(4.2, 2.7, -7.2);
    scene.add(altarBowl);
    if (p.torches) flameSpots.push([4.2, 3.15, -7.2]);

    // Optional stone sun-god throne in center-back (compact crest well above head)
    if (p.throne) {
      const dais = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.7, 5.4), stoneMat);
      dais.position.set(0, 0.35, -10.8);
      dais.receiveShadow = true;
      scene.add(dais);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 2.2), stoneMat);
      seat.position.set(0, 1.4, -11.6);
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.8, 6.2, 0.9), stoneMat);
      back.position.set(0, 4.5, -12.6);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 1.1), goldTrimMat);
      crest.position.set(0, 7.8, -12.5);
      scene.add(seat, back, crest);
    }
  }

  // 3. Ancient stone temple gate mode (for enemy tribe raid)
  if (p.mode === "gate") {
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(16, 11, 4.2), stoneMat);
    leftWall.position.set(-13.5, 5.5, -18);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(16, 11, 4.2), stoneMat);
    rightWall.position.set(13.5, 5.5, -18);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(14.5, 3.2, 4.8), stoneMat);
    lintel.position.set(0, 10.6, -18);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.6, 5.2), goldTrimMat);
    crest.position.set(0, 12.4, -18);
    for (const m of [leftWall, rightWall, lintel, crest]) {
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
    }
    if (p.torches) {
      for (const gx of [-6.2, 6.2]) {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.2, 1.8), stoneMat);
        ped.position.set(gx, 1.6, -15.2);
        scene.add(ped);
        flameSpots.push([gx, 3.5, -15.2]);
      }
    }
  }

  // 4. Procedural blocky jungle trees (avoiding the active clearing/path & camera corridor)
  const addTree = (x: number, z: number, scale: number) => {
    const trunkH = (11 + r() * 9) * scale;
    const trunkW = (1.3 + r() * 0.9) * scale;
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(trunkW, trunkH, trunkW), barkMat);
    trunk.position.y = trunkH / 2;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    // Flared surface roots at base
    for (let k = 0; k < 2; k++) {
      const root = new THREE.Mesh(new THREE.BoxGeometry(trunkW * 2.1, 1.1 * scale, trunkW * 0.7), barkMat);
      root.position.y = 0.45 * scale;
      root.rotation.y = k * Math.PI * 0.5 + r() * 0.4;
      g.add(root);
    }

    // 3 stacked blocky canopy clusters in rich greens
    const tiers = [
      [trunkW * 4.6, 3.6 * scale, trunkW * 4.4, trunkH * 0.86, 0],
      [trunkW * 3.6, 3.2 * scale, trunkW * 3.6, trunkH * 1.06, 1],
      [trunkW * 2.3, 2.5 * scale, trunkW * 2.3, trunkH * 1.24, 2],
    ] as const;
    for (const [cw, ch, cd, cy, mi] of tiers) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), leafMats[(mi + Math.floor(r() * 2)) % 3]);
      leaf.position.set((r() - 0.5) * 1.0, cy, (r() - 0.5) * 1.0);
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      g.add(leaf);
    }

    // Hanging jungle vines from canopy
    const vineCount = 2 + Math.floor(r() * 3);
    for (let v = 0; v < vineCount; v++) {
      const vh = 3.2 + r() * 5.2;
      const vx = (r() - 0.5) * trunkW * 3.2;
      const vz = (r() - 0.5) * trunkW * 3.2;
      const vine = new THREE.Mesh(new THREE.BoxGeometry(0.24, vh, 0.24), vineMat);
      vine.position.set(vx, trunkH * 0.78 - vh / 2, vz);
      g.add(vine);
    }

    g.position.set(x, 0, z);
    g.rotation.y = r() * Math.PI * 2;
    scene.add(g);
  };

  for (let i = 0; i < p.treeCount; i++) {
    let x = (r() - 0.5) * 145;
    let z = -90 + r() * 118;
    // Keep foreground camera & actors clear!
    if (p.mode === "trail") {
      if (Math.abs(x) < 7.8 && z > -42 && z < 26) x = x < 0 ? -8.5 - r() * 16 : 8.5 + r() * 16;
    } else if (p.mode === "temple") {
      const dist = Math.hypot(x, z + 8);
      if (dist < p.clearingRadius + 5.5 || (Math.abs(x) < 12 && z > -6 && z < 26)) {
        const ang = r() * Math.PI * 2;
        const rad = p.clearingRadius + 8 + r() * 44;
        x = Math.cos(ang) * rad;
        z = -10 + Math.sin(ang) * rad;
        if (Math.abs(x) < 11 && z > 2) z = -28 - r() * 34;
      }
    } else {
      if (Math.abs(x) < 9.5 && z > -24 && z < 26) x = x < 0 ? -10.5 - r() * 18 : 10.5 + r() * 18;
    }
    addTree(x, z, 0.85 + r() * 0.65);
  }

  // 5. Lush ground ferns, bushes & mossy boulders bordering the trail/clearing
  const bushCount = 46;
  for (let i = 0; i < bushCount; i++) {
    let bx = (r() - 0.5) * 58;
    let bz = -48 + r() * 62;
    if (p.mode === "trail" && Math.abs(bx) < 5.2 && bz > -24 && bz < 22) bx = bx < 0 ? -5.8 - r() * 4 : 5.8 + r() * 4;
    if (p.mode === "temple" && Math.hypot(bx, bz + 6) < 13.5) bx = bx < 0 ? -14.5 - r() * 8 : 14.5 + r() * 8;
    if (p.mode === "gate" && Math.abs(bx) < 6.5 && bz > -20 && bz < 20) bx = bx < 0 ? -7.2 - r() * 6 : 7.2 + r() * 6;
    const isRock = r() < 0.25;
    const s = 0.8 + r() * 1.4;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.8 * s, (isRock ? 1.1 : 1.5) * s, 1.6 * s),
      isRock ? stoneMat : (r() < 0.5 ? fernMat : leafMats[1]),
    );
    mesh.position.set(bx, ((isRock ? 1.1 : 1.5) * s) / 2, bz);
    mesh.rotation.y = r() * Math.PI;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // 6. Optional lit torches
  const fxList: Vfx[] = [];
  flameSpots.forEach((pos, idx) => {
    const f = vfx.get("flame")({ pos, size: 1.9, light: idx < 3 ? 8 : 0 }, shotSeed + idx * 29);
    scene.add(f.object);
    fxList.push(f);
  });
  return fxList;
}
