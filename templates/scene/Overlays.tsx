// High-energy viral comic overlays: slamming red ❌ stamp, corner slapstick badges ("30 TON?!", "24 KM!!", "400 M", "1996!"),
// and outer-edge anime/cartoon speedline bursts on key punchline impacts (ZERO obstruction of center action or bottom subtitles!).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, HOOK_POKE, AHA_AT, GOSSIP_AHA, VAULT_SLAM, VAULT_OPEN } from "./story";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const backOut = (u: number) => {
  const x = clamp01(u) - 1;
  const s = 1.9;
  return 1 + (s + 1) * x * x * x + s * x * x;
};

type BadgeSpec = { a: number; b: number; text: string; bg: string; fg: string; rot: number };
const BADGES: BadgeSpec[] = [
  { a: 1072, b: 1148, text: "30 TON?!", bg: "#ff4742", fg: "#fffdf4", rot: 7 },
  { a: 1634, b: 1738, text: "24 KM!!", bg: "#ff9b26", fg: "#201424", rot: -6 },
  { a: 1866, b: 1994, text: "400 METER!", bg: "#ffd842", fg: "#201424", rot: 5 },
  { a: 2888, b: 2926, text: "1996!", bg: "#ffe04a", fg: "#201424", rot: -7 },
];

const SPEED_BEATS = [
  Math.round(HOOK_POKE * FPS),
  558,
  1072,
  Math.round(AHA_AT * FPS),
  1632,
  Math.round(GOSSIP_AHA * FPS),
  Math.round(VAULT_SLAM * FPS),
  Math.round(VAULT_OPEN * FPS),
];

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();

  // 1. Giant Comic Red ❌ Stamp slamming down on "Bukan pasukan elit, bukan sniper!" (f558..f621)
  const showX = f >= 558 && f <= 621;
  const xProg = showX ? clamp01((f - 558) / 7) : 0;
  const xFade = showX ? clamp01((621 - f) / 6) : 0;
  const xScale = showX ? 2.4 - 1.4 * backOut(xProg) : 1;

  // 2. Corner Comic Badge Pops (top-right safe corner — never covering faces or bottom subtitles!)
  const badge = BADGES.find((b) => f >= b.a && f <= b.b);

  // 3. Outer-Edge Comic Speedline Bursts for 12 frames on major slapstick punchlines!
  let burstOp = 0;
  let burstPhase = 0;
  for (const bf of SPEED_BEATS) {
    if (f >= bf && f < bf + 12) {
      const u = (f - bf) / 12;
      burstOp = Math.max(burstOp, (1 - u) * 0.72);
      burstPhase = f - bf;
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Radial outer-edge comic speedline burst on impact beats */}
      {burstOp > 0.02 && (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, opacity: burstOp }}
        >
          {Array.from({ length: 28 }).map((_, i) => {
            const ang = ((i / 28) * Math.PI * 2) + (burstPhase % 2) * 0.05;
            const rIn = 460 + (i % 3) * 90;
            const rOut = 1220;
            const cx = 540, cy = 920;
            const x1 = cx + Math.cos(ang) * rIn, y1 = cy + Math.sin(ang) * rIn;
            const x2 = cx + Math.cos(ang - 0.032) * rOut, y2 = cy + Math.sin(ang - 0.032) * rOut;
            const x3 = cx + Math.cos(ang + 0.032) * rOut, y3 = cy + Math.sin(ang + 0.032) * rOut;
            return (
              <polygon
                key={i}
                points={`${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)}`}
                fill={i % 3 === 0 ? "#ffe45e" : "#201424"}
                fillOpacity={i % 3 === 0 ? 0.85 : 0.45}
              />
            );
          })}
        </svg>
      )}

      {/* Slamming Giant Red ❌ Stamp on "Bukan pasukan elit, bukan sniper!" */}
      {showX && (
        <div
          style={{
            position: "absolute",
            top: 410,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: xFade,
            transform: `scale(${xScale.toFixed(3)}) rotate(-8deg)`,
          }}
        >
          <svg width={440} height={440} viewBox="0 0 240 240">
            <path
              d="M42 42 L198 198 M198 42 L42 198"
              stroke="#201424"
              strokeWidth={46}
              strokeLinecap="round"
            />
            <path
              d="M42 42 L198 198 M198 42 L42 198"
              stroke="#e83630"
              strokeWidth={28}
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}

      {/* Punchy Top-Right Comic Corner Badge */}
      {badge && (() => {
        const enter = clamp01((f - badge.a) / 8);
        const exit = clamp01((badge.b - f) / 6);
        const sc = backOut(enter) * (0.94 + 0.06 * exit);
        return (
          <div
            style={{
              position: "absolute",
              top: 120,
              right: 52,
              opacity: Math.min(enter * 2, exit),
              transform: `scale(${sc.toFixed(3)}) rotate(${badge.rot}deg)`,
              background: badge.bg,
              color: badge.fg,
              fontFamily: '"Trebuchet MS", "Segoe UI", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: 54,
              letterSpacing: "0.02em",
              padding: "12px 28px",
              borderRadius: 20,
              border: "6px solid #201424",
              boxShadow: "8px 8px 0px #201424",
            }}
          >
            {badge.text}
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
