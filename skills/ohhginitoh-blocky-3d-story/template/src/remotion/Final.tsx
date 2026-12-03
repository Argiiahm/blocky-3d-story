// The finished video: 3D reel + captions + audio. Layer order as measured: render (with shake and motion blur) →
// captions on top → encode. The audio is one pre-mixed file (voice + music bed), which stops dead where the mix ends.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasHost } from "./CanvasHost";
import { Captions, type Caption } from "./Captions";

export type CtaOverlay = {
  from: number;
  duration?: number;
  title?: string;
  subtitle?: string;
  top?: number;
};

export type FinalProps = {
  shots: Record<string, unknown>;
  captions: Caption[];
  audio?: string;
  scale?: number;
  watermark?: string;
  cta?: CtaOverlay | CtaOverlay[];
};

const CtaBanner: React.FC<{ item: CtaOverlay }> = ({ item }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const k = height / 960;
  const dur = item.duration ?? 95;
  const t = frame - item.from;
  if (t < 0 || t >= dur) return null;

  // Snappy elastic pop-in (0..8), lively pulse mid, clean pop-out (last 6 frames)
  let sc = 1;
  let op = 1;
  if (t < 8) {
    const u = t / 8;
    sc = 0.55 + 0.52 * Math.sin(u * Math.PI * 0.72) + 0.05 * u;
    op = Math.min(1, u * 1.6);
  } else if (t > dur - 6) {
    const u = (dur - t) / 6;
    sc = 0.72 + 0.28 * u;
    op = Math.max(0, u);
  } else {
    sc = 1 + 0.025 * Math.sin((t - 8) * 0.28);
  }
  const iconBob = Math.sin(t * 0.42) * 3 * k;
  const title = item.title ?? "LIKE DAN SUBSCRIBE";
  const subtitle = item.subtitle ?? "Untuk Bantu Dia!";
  const topPx = (item.top ?? 92) * k;

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: op,
        transform: `scale(${sc})`,
        transformOrigin: "center top",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6 * k,
          padding: `${12 * k}px ${22 * k}px`,
          borderRadius: 18 * k,
          background: "linear-gradient(180deg, rgba(16, 20, 30, 0.92), rgba(10, 13, 22, 0.94))",
          border: `${2.5 * k}px solid rgba(255, 214, 70, 0.92)`,
          boxShadow: `0 ${10 * k}px ${26 * k}px rgba(0, 0, 0, 0.60), 0 0 ${16 * k}px rgba(255, 59, 92, 0.35)`,
          maxWidth: "88%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 * k }}>
          {/* Thumbs-up SVG icon */}
          <svg
            width={28 * k}
            height={28 * k}
            viewBox="0 0 24 24"
            fill="#38d9ff"
            style={{ transform: `translateY(${iconBob}px) rotate(-6deg)`, flexShrink: 0 }}
          >
            <path d="M2 21h4V9H2v12zm20-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L13.17 1 6.59 7.59C6.22 7.95 6 8.45 6 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
          </svg>
          <span
            style={{
              fontFamily: "CaptionFont, Poppins, sans-serif",
              fontSize: 25 * k,
              fontWeight: 900,
              letterSpacing: 0.6 * k,
              color: "#ffffff",
              background: "linear-gradient(90deg, #ff2e4c, #ff5e3a)",
              padding: `${4 * k}px ${14 * k}px`,
              borderRadius: 10 * k,
              textShadow: `0 ${2 * k}px ${4 * k}px rgba(0,0,0,0.45)`,
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
          {/* Bell SVG icon */}
          <svg
            width={26 * k}
            height={26 * k}
            viewBox="0 0 24 24"
            fill="#ffd646"
            style={{ transform: `translateY(${-iconBob}px) rotate(8deg)`, flexShrink: 0 }}
          >
            <path d="M12 22c1.1 0 2-.9 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4a1.5 1.5 0 0 0-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
          </svg>
        </div>
        {subtitle ? (
          <div
            style={{
              fontFamily: "CaptionFont, Poppins, sans-serif",
              fontSize: 24 * k,
              fontWeight: 800,
              color: "#ffe26a",
              WebkitTextStroke: `${1.8 * k}px rgba(0, 0, 0, 0.85)`,
              paintOrder: "stroke fill",
              textShadow: `0 ${2 * k}px ${6 * k}px rgba(0, 0, 0, 0.75)`,
              lineHeight: 1.15,
              textAlign: "center",
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const Watermark: React.FC<{ text: string }> = ({ text }) => {
  const { height } = useVideoConfig();
  const k = height / 960;
  return (
    <div
      style={{
        position: "absolute",
        top: 24 * k,
        right: 26 * k,
        fontFamily: "CaptionFont, Poppins, sans-serif",
        fontSize: 22 * k,
        fontWeight: 700,
        letterSpacing: 0.4 * k,
        color: "rgba(255, 255, 255, 0.72)",
        WebkitTextStroke: `${1.5 * k}px rgba(0, 0, 0, 0.42)`,
        paintOrder: "stroke fill",
        textShadow: `0 ${2 * k}px ${6 * k}px rgba(0, 0, 0, 0.55)`,
        userSelect: "none",
      }}
    >
      {text}
    </div>
  );
};

export const Final: React.FC<FinalProps> = ({ shots, captions, audio, scale, watermark = "ohhginitoh", cta }) => {
  const ctas = cta ? (Array.isArray(cta) ? cta : [cta]) : [];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <CanvasHost program="reel" props={shots} scale={scale} />
      <Captions captions={captions} />
      {ctas.map((item, idx) => (
        <CtaBanner key={idx} item={item} />
      ))}
      {watermark ? <Watermark text={watermark} /> : null}
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};

/** a single caption over a plain frame or a still: used to check the caption style against the reference */
export const CaptionTest: React.FC<{ word: string; background?: string }> = ({ word, background }) => (
  <AbsoluteFill style={{ background: "#5a5560" }}>
    {background ? <img src={staticFile(background)} style={{ position: "absolute", width: "100%", height: "100%" }} /> : null}
    <Captions captions={[{ w: word, f: 0 }]} />
  </AbsoluteFill>
);
