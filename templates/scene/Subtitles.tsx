// Non-obstructive lower-safe-band kinetic Indonesian subtitles matching the cartoon-3d-short aesthetic.
// Positioned at bottom: 148px (above platform UI, below upper-middle hero action stage) as a compact
// single-line translucent plum ribbon with word-by-word highlight and thick #201424 comic stroke.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS } from "./story";
import { SUB_CUES } from "./subtitles_data";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;

  const cue = SUB_CUES.find((c) => t >= c.start && t <= c.end);
  if (!cue) return null;

  const enter = clamp01((t - cue.start) / 0.11);
  const exit = clamp01((cue.end - t) / 0.09);
  const easeOut = 1 - (1 - enter) ** 3;
  const opacity = Math.min(easeOut, exit);
  const ty = (1 - easeOut) * 14;
  const sc = 0.94 + 0.06 * easeOut;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 142,
        paddingLeft: 54,
        paddingRight: 54,
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)})`,
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: "8px 18px",
          maxWidth: 960,
          padding: "11px 28px 13px",
          borderRadius: 22,
          background: "rgba(24, 16, 30, 0.56)",
          border: "2.5px solid rgba(36, 23, 38, 0.85)",
          boxShadow: "0 8px 22px rgba(10, 6, 16, 0.36)",
        }}
      >
        {cue.words.map((w, idx) => {
          const isActive = t >= w.start - 0.03 && t <= w.end + 0.04;
          const isPast = t > w.end + 0.04;
          const actProg = isActive ? clamp01((t - (w.start - 0.03)) / 0.08) : 0;
          const pop = isActive ? 1 + 0.055 * Math.sin(actProg * Math.PI * 0.65) : 1;
          const color = isActive
            ? w.emph
              ? "#ffcb36"
              : "#ffe55c"
            : w.emph && isPast
              ? "#ffe888"
              : isPast
                ? "#fffdf6"
                : "rgba(255, 252, 245, 0.86)";

          return (
            <span
              key={`${cue.start}_${idx}`}
              style={{
                display: "inline-block",
                fontFamily: '"Trebuchet MS", "Segoe UI", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: w.emph && isActive ? 47 : 44,
                lineHeight: 1.15,
                letterSpacing: "0.004em",
                color,
                WebkitTextStroke: "8px #1f1324",
                paintOrder: "stroke fill",
                textShadow: "0 4px 10px rgba(0, 0, 0, 0.48)",
                transform: `translateY(${isActive ? -3 : 0}px) scale(${pop.toFixed(3)})`,
                transformOrigin: "50% 80%",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
