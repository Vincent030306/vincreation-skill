// Theatrical Anime Cinema Subtitles (v2) — Non-obstructive lower-safe-band layout with electric cyan/gold word pops.
// Sits cleanly in the lower safe band (bottom: 164px) so sword clashes, characters, and VFX stay 100% unobstructed!
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export type SubWord = { text: string; start: number; end: number; emph?: boolean };
export type SubCue = { start: number; end: number; words: SubWord[] };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const Subtitles: React.FC<{
  cues: SubCue[];
  fps?: number;
  mode?: "punch-word" | "safe-pill";
}> = ({ cues, fps = 30, mode = "safe-pill" }) => {
  const f = useCurrentFrame();
  const t = f / fps;

  const cue = cues.find((c) => t >= c.start && t <= c.end);
  if (!cue) return null;

  if (mode === "punch-word") {
    const active =
      cue.words.find((w) => t >= w.start - 0.03 && t <= w.end + 0.05) ??
      cue.words[cue.words.length - 1];
    if (!active) return null;
    const prog = clamp01((t - active.start) / 0.07);
    const sc = Math.min(1.06, 0.90 + 0.16 * Math.sin(prog * Math.PI * 0.68) + 0.1 * prog);

    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 210,
          paddingLeft: 64,
          paddingRight: 64,
        }}
      >
        <div
          style={{
            transform: `scale(${sc.toFixed(3)})`,
            fontFamily: '"Montserrat", "Segoe UI", "Arial Black", sans-serif',
            fontWeight: 900,
            fontSize: 76,
            lineHeight: 1.08,
            textAlign: "center",
            color: active.emph ? "#38F2FF" : "#FFFFFF",
            WebkitTextStroke: "13px #06070D",
            paintOrder: "stroke fill",
            textShadow: "0 10px 26px rgba(0, 0, 0, 0.85)",
          }}
        >
          {active.text}
        </div>
      </AbsoluteFill>
    );
  }

  // Default theatrical anime cinema subtitle bar (non-obstructive lower safe band!)
  const enter = clamp01((t - cue.start) / 0.12);
  const exit = clamp01((cue.end - t) / 0.10);
  const easeOut = 1 - (1 - enter) ** 3;
  const opacity = Math.min(easeOut, exit);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 162,
        paddingLeft: 52,
        paddingRight: 52,
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${((1 - easeOut) * 12).toFixed(1)}px)`,
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: "8px 19px",
          maxWidth: 960,
          padding: "13px 30px 15px",
          borderRadius: 18,
          background: "linear-gradient(180deg, rgba(8, 11, 22, 0.74) 0%, rgba(4, 6, 14, 0.88) 100%)",
          border: "1.5px solid rgba(90, 210, 255, 0.26)",
          boxShadow: "0 14px 34px rgba(0, 0, 0, 0.68)",
        }}
      >
        {(() => {
          const foundIdx = cue.words.findIndex((w) => t >= w.start && t < w.end);
          const activeIdx =
            foundIdx >= 0
              ? foundIdx
              : cue.words.length > 0 && t >= cue.words[cue.words.length - 1].end
                ? cue.words.length - 1
                : 0;
          return cue.words.map((w, idx) => {
            const isActive = idx === activeIdx;
            const color = isActive
              ? w.emph
                ? "#38F2FF"
                : "#FFE266"
              : w.emph
                ? "#AEEFFF"
                : "#F4F6FA";
            return (
              <span
                key={`${cue.start}_${idx}`}
                style={{
                  display: "inline-block",
                  fontFamily: '"Montserrat", "Segoe UI", "Trebuchet MS", sans-serif',
                  fontWeight: 800,
                  fontSize: 41,
                  letterSpacing: "0.015em",
                  color,
                  WebkitTextStroke: "8px #05060C",
                  paintOrder: "stroke fill",
                  textShadow:
                    isActive && w.emph
                      ? "0 0 18px rgba(56, 242, 255, 0.55)"
                      : "0 4px 12px rgba(0,0,0,0.7)",
                  transform: `translateY(${isActive ? -2 : 0}px) scale(${isActive ? 1.04 : 1})`,
                }}
              >
                {w.text}
              </span>
            );
          });
        })()}
      </div>
    </AbsoluteFill>
  );
};
