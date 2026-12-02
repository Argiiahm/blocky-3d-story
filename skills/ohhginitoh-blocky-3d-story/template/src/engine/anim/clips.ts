// Animation clips as keyframe data (degrees, frames at 30 fps) and a seekable evaluator.
// Conventions: shoulderPitch 0 = arm down, 90 = forward, 180 = up; shoulderRoll 0 = against body, 90 = straight out;
// hipPitch + = leg forward; headYaw + = to the left of the character; headPitch + = down; torsoPitch + = lean forward.
// Timings measured on the reference (reconstruction report D, section 8); rig-space angles are estimates.
import { evalTrack, Key } from "../core/ease";
import { Registry } from "../core/registry";

export type Pose = Record<string, number>;
export type Clip = { loop?: boolean; period?: number; tracks: Record<string, Key[]> };

export const clips = new Registry<Clip>("clip");
const both = (name: string, keys: Key[]) => ({ ["L." + name]: keys, ["R." + name]: keys });

clips.add("rest", { tracks: {} });
clips.add("coolIdle", {
  loop: true, period: 90,
  tracks: {
    rootY: [{ f: 0, v: 0 }, { f: 45, v: 0.045, ease: "sine" }, { f: 90, v: 0, ease: "sine" }],
    headRoll: [{ f: 0, v: -2.5 }, { f: 45, v: 3.0, ease: "sine" }, { f: 90, v: -2.5, ease: "sine" }],
    headYaw: [{ f: 0, v: -4 }, { f: 45, v: 5, ease: "sine" }, { f: 90, v: -4, ease: "sine" }],
    "L.shoulderRoll": [{ f: 0, v: 5 }, { f: 45, v: 8, ease: "sine" }, { f: 90, v: 5, ease: "sine" }],
    "R.shoulderRoll": [{ f: 0, v: 5 }, { f: 45, v: 8, ease: "sine" }, { f: 90, v: 5, ease: "sine" }],
  },
});
clips.add("sit", {
  loop: true, period: 90,
  tracks: {
    rootY: [{ f: 0, v: -0.78 }, { f: 45, v: -0.74, ease: "sine" }, { f: 90, v: -0.78, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 86 }],
    "R.hipPitch": [{ f: 0, v: 86 }],
    torsoPitch: [{ f: 0, v: 5 }],
    "L.shoulderPitch": [{ f: 0, v: 32 }],
    "R.shoulderPitch": [{ f: 0, v: 26 }],
    "L.shoulderRoll": [{ f: 0, v: 8 }],
    "R.shoulderRoll": [{ f: 0, v: 8 }],
    headRoll: [{ f: 0, v: -3 }, { f: 45, v: 2.5, ease: "sine" }, { f: 90, v: -3, ease: "sine" }],
  },
});
clips.add("kneel", {
  tracks: {
    rootY: [{ f: 0, v: -0.95 }],
    "L.hipPitch": [{ f: 0, v: 65 }],
    "R.hipPitch": [{ f: 0, v: -25 }],
    torsoPitch: [{ f: 0, v: 18 }],
    ...both("shoulderPitch", [{ f: 0, v: 65 }]),
    ...both("shoulderRoll", [{ f: 0, v: 12 }]),
  },
});
clips.add("handsOnHips", {
  tracks: {
    ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 30, ease: "backOut" }]),
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 12, ease: "snap" }]),
    headRoll: [{ f: 0, v: 0 }, { f: 5, v: 5, ease: "smooth" }],
  },
});
clips.add("shrugOut", { tracks: both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 40, ease: "backOut" }, { f: 3, v: 42 }, { f: 15, v: 35, ease: "settle" }]) });
clips.add("wave", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 165, ease: "snap" }, { f: 26, v: 165 }, { f: 28, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 72, ease: "snap" }, { f: 8.75, v: 24, ease: "sine" }, { f: 14.5, v: 72, ease: "sine" }, { f: 20.25, v: 24, ease: "sine" }, { f: 26, v: 72, ease: "sine" }, { f: 28, v: 0, ease: "snap" }],
  },
});
clips.add("handUpQuick", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 120, ease: "snap" }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 2, v: 15, ease: "snap" }] } });
clips.add("pointUp", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 135, ease: "snap" }, { f: 3, v: 145, ease: "backOut" }, { f: 5, v: 140 }, { f: 18, v: 140 }, { f: 20, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 20, ease: "snap" }, { f: 18, v: 20 }, { f: 20, v: 0, ease: "snap" }],
  },
});
clips.add("armsUp", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 2, v: 160, ease: "backOut" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 20, ease: "snap" }]) } });
clips.add("castForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 7, v: 95, ease: "snap" }, { f: 9, v: 90 }], torsoPitch: [{ f: 0, v: 0 }, { f: 9, v: 0 }, { f: 11, v: -10, ease: "snap" }] } });
clips.add("castUpBoth", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 150, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 25, ease: "snap" }]) } });
clips.add("reachForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 62, ease: "snap" }] } }); // arm held forward and down, as in S24
clips.add("presentPlate", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 14, v: 80, ease: "smooth" }] } });
clips.add("cheerLoop", {
  loop: true, period: 12,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 150 }, { f: 6, v: 175, ease: "sine" }, { f: 12, v: 150, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 175 }, { f: 6, v: 150, ease: "sine" }, { f: 12, v: 175, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 20 }]),
    rootY: [{ f: 0, v: 0 }, { f: 3, v: 0.15, ease: "sine" }, { f: 6, v: 0, ease: "sine" }, { f: 9, v: 0.15, ease: "sine" }, { f: 12, v: 0, ease: "sine" }],
  },
});
clips.add("walk", {
  loop: true, period: 20,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: -30 }, { f: 10, v: 30, ease: "sine" }, { f: 20, v: -30, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 30 }, { f: 10, v: -30, ease: "sine" }, { f: 20, v: 30, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 35 }, { f: 10, v: -35, ease: "sine" }, { f: 20, v: 35, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -35 }, { f: 10, v: 35, ease: "sine" }, { f: 20, v: -35, ease: "sine" }],
  },
});
clips.add("runLeaning", {
  loop: true, period: 14,
  tracks: {
    torsoPitch: [{ f: 0, v: 28 }], ...both("shoulderPitch", [{ f: 0, v: -40 }]), headPitch: [{ f: 0, v: -25 }],
    "L.hipPitch": [{ f: 0, v: 55 }, { f: 7, v: -55, ease: "sine" }, { f: 14, v: 55, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -55 }, { f: 7, v: 55, ease: "sine" }, { f: 14, v: -55, ease: "sine" }],
  },
});
clips.add("floatRise", {
  tracks: {
    rootY: [{ f: 0, v: 0.0 }, { f: 10, v: 1.8, ease: "smooth" }, { f: 45, v: 9.5, ease: "linear" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 12, v: -14, ease: "smooth" }, { f: 45, v: -18 }],
    "L.shoulderPitch": [{ f: 0, v: 40 }, { f: 10, v: 165, ease: "backOut" }, { f: 22, v: 135, ease: "sine" }, { f: 34, v: 170, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 40 }, { f: 10, v: 145, ease: "backOut" }, { f: 22, v: 172, ease: "sine" }, { f: 34, v: 138, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 15 }, { f: 12, v: 38, ease: "smooth" }]),
    "L.hipPitch": [{ f: 0, v: 0 }, { f: 10, v: 32, ease: "sine" }, { f: 20, v: -22, ease: "sine" }, { f: 30, v: 34, ease: "sine" }, { f: 42, v: -20, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: 0 }, { f: 10, v: -22, ease: "sine" }, { f: 20, v: 32, ease: "sine" }, { f: 30, v: -20, ease: "sine" }, { f: 42, v: 34, ease: "sine" }],
  },
});
clips.add("floatHover", {
  loop: true, period: 36,
  tracks: {
    rootY: [{ f: 0, v: 2.6 }, { f: 18, v: 3.5, ease: "sine" }, { f: 36, v: 2.6, ease: "sine" }],
    torsoPitch: [{ f: 0, v: -10 }, { f: 18, v: -15, ease: "sine" }, { f: 36, v: -10, ease: "sine" }],
    "L.shoulderPitch": [{ f: 0, v: 148 }, { f: 18, v: 170, ease: "sine" }, { f: 36, v: 148, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 170 }, { f: 18, v: 145, ease: "sine" }, { f: 36, v: 170, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 34 }]),
    "L.hipPitch": [{ f: 0, v: 26 }, { f: 18, v: -18, ease: "sine" }, { f: 36, v: 26, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -18 }, { f: 18, v: 26, ease: "sine" }, { f: 36, v: -18, ease: "sine" }],
  },
});
clips.add("floatHigh", {
  tracks: {
    rootY: [{ f: 0, v: 5.5 }, { f: 50, v: 14.0, ease: "linear" }],
    torsoPitch: [{ f: 0, v: -16 }, { f: 50, v: -22 }],
    "L.shoulderPitch": [{ f: 0, v: 168 }, { f: 16, v: 140, ease: "sine" }, { f: 32, v: 172, ease: "sine" }, { f: 50, v: 148, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 142 }, { f: 16, v: 172, ease: "sine" }, { f: 32, v: 140, ease: "sine" }, { f: 50, v: 170, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 42 }]),
    "L.hipPitch": [{ f: 0, v: 30 }, { f: 15, v: -24, ease: "sine" }, { f: 30, v: 32, ease: "sine" }, { f: 45, v: -22, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -24 }, { f: 15, v: 30, ease: "sine" }, { f: 30, v: -22, ease: "sine" }, { f: 45, v: 32, ease: "sine" }],
  },
});
clips.add("floatDown", {
  tracks: {
    rootY: [{ f: 0, v: 6.2 }, { f: 38, v: 0.0, ease: "settle" }],
    torsoPitch: [{ f: 0, v: -10 }, { f: 38, v: 0, ease: "smooth" }],
    ...both("shoulderPitch", [{ f: 0, v: 120 }, { f: 38, v: 15, ease: "smooth" }]),
    ...both("shoulderRoll", [{ f: 0, v: 26 }, { f: 38, v: 6, ease: "smooth" }]),
    "L.hipPitch": [{ f: 0, v: 18 }, { f: 38, v: 0, ease: "smooth" }],
    "R.hipPitch": [{ f: 0, v: -12 }, { f: 38, v: 0, ease: "smooth" }],
  },
});
clips.add("jumpReach", {
  tracks: {
    rootY: [{ f: 0, v: 0 }, { f: 10, v: 2.3, ease: "backOut" }, { f: 22, v: 0.0, ease: "smooth" }],
    torsoPitch: [{ f: 0, v: 12 }, { f: 10, v: -8, ease: "snap" }, { f: 22, v: 6, ease: "smooth" }],
    "R.shoulderPitch": [{ f: 0, v: 30 }, { f: 8, v: 174, ease: "snap" }, { f: 22, v: 110, ease: "smooth" }],
    "L.shoulderPitch": [{ f: 0, v: 20 }, { f: 8, v: 145, ease: "snap" }, { f: 22, v: 60, ease: "smooth" }],
    "L.hipPitch": [{ f: 0, v: 0 }, { f: 10, v: 28, ease: "snap" }, { f: 22, v: 0, ease: "smooth" }],
    "R.hipPitch": [{ f: 0, v: 0 }, { f: 10, v: -20, ease: "snap" }, { f: 22, v: 0, ease: "smooth" }],
  },
});
clips.add("pullRope", {
  loop: true, period: 30,
  tracks: {
    torsoPitch: [{ f: 0, v: -18 }, { f: 15, v: -24, ease: "sine" }, { f: 30, v: -18, ease: "sine" }],
    ...both("shoulderPitch", [{ f: 0, v: 132 }, { f: 15, v: 144, ease: "sine" }, { f: 30, v: 132, ease: "sine" }]),
    ...both("shoulderRoll", [{ f: 0, v: 14 }]),
    "L.hipPitch": [{ f: 0, v: 28 }],
    "R.hipPitch": [{ f: 0, v: -26 }],
    headPitch: [{ f: 0, v: -22 }],
  },
});

/** pose of a clip at local frame f (frames since the clip started). Pure and seekable. */
export const evalClip = (id: string, f: number): Pose => {
  const c = clips.get(id);
  const lf = c.loop && c.period ? ((f % c.period) + c.period) % c.period : f;
  const pose: Pose = {};
  for (const [name, keys] of Object.entries(c.tracks)) pose[name] = evalTrack(keys, lf);
  return pose;
};
