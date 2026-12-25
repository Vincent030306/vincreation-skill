// Lapisan 2D di atas kanvas 3D: caption, garis kecepatan, kilat, panel sistem.
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
const clamp01 = (x: number) => min(1, max(0, x));
const overshoot = (x: number, s = 1.9) => { const k = clamp01(x) - 1; return 1 + (s + 1) * k * k * k + s * k * k; };

export type Word = {text: string; start: number; end: number; hot?: boolean};
/** Caption satu kata. Muncul 0.13 dtk dari 45% ke 100% dengan sedikit lewat batas, lalu DIAM supaya terbaca. */
export const Captions: React.FC<{t: number; words: Word[]; font?: string; color?: string; hot?: string; y?: number; size?: number}> =
  ({t, words, font = '"Arial Black", sans-serif', color = '#f6ff3d', hot = '#ff4545', y = 0.655, size = 92}) => {
    let i = -1; for (let n = 0; n < words.length; n++) if (words[n].start <= t) i = n; if (i < 0) return null;
    const w = words[i], next = words[i + 1]?.start ?? Infinity; if (t > Math.min(next, w.end + 0.35)) return null;
    const k = clamp01((t - w.start) / 0.13), s = 0.45 + 0.55 * overshoot(k, 2.2), fit = Math.min(1, 11 / Math.max(1, w.text.length));
    return <AbsoluteFill><div style={{position: 'absolute', top: `${y * 100}%`, left: 60, right: 60, textAlign: 'center', transform: `translateY(-50%) scale(${s})`, fontFamily: font, fontWeight: 900, fontSize: size * Math.max(0.62, fit), lineHeight: 1, color: w.hot ? hot : color, WebkitTextStroke: '15px #0b0b0f', paintOrder: 'stroke fill', filter: 'drop-shadow(0 6px 0 rgba(0,0,0,.55))'} as React.CSSProperties}>{w.text}</div></AbsoluteFill>;
  };

/** Garis kecepatan dari tepi. Pola diacak tiap 2 frame supaya bergetar seperti anime. */
export const SpeedLines: React.FC<{frame: number; opacity?: number; count?: number; color?: string}> = ({frame, opacity = 0.7, count = 46, color = '#fff'}) => {
  const f = Math.floor(frame / 2);
  return <AbsoluteFill style={{opacity}}><svg viewBox="0 0 1080 1920" width="100%" height="100%">{Array.from({length: count}, (_, i) => { const a = (i / count) * Math.PI * 2 + random(`a${i}-${f}`) * 0.12, r0 = 620 + random(`r${i}-${f}`) * 380, w = 0.004 + random(`w${i}-${f}`) * 0.012, R = 1500, X = 540, Y = 900; return <polygon key={i} fill={color} points={`${X + Math.cos(a) * r0},${Y + Math.sin(a) * r0 * 1.35} ${X + Math.cos(a - w) * R},${Y + Math.sin(a - w) * R * 1.35} ${X + Math.cos(a + w) * R},${Y + Math.sin(a + w) * R * 1.35}`} />; })}</svg></AbsoluteFill>;
};
/** Kilat benturan. Paling banyak 1 kali per benturan dan tidak beruntun, karena kilat beruntun berisiko untuk penonton fotosensitif. */
export const Flash: React.FC<{t: number; color?: string; peak?: number; dur?: number}> = ({t, color = '#fff', peak = 0.85, dur = 0.16}) => (t < 0 || t > dur ? null : <AbsoluteFill style={{background: color, opacity: peak * (1 - t / dur)}} />);
/** Panel "sistem" ala game, untuk angka, level, pengumuman. */
export const SystemPanel: React.FC<{t: number; title: string; lines: string[]; font?: string; accent?: string; y?: number}> = ({t, title, lines, font = '"Arial Black", sans-serif', accent = '#4dc3ff', y = 0.2}) => (t < 0 ? null :
  <AbsoluteFill><div style={{position: 'absolute', top: `${y * 100}%`, left: 170, right: 170, transform: `scale(${overshoot(t / 0.2)})`, border: `5px solid ${accent}`, borderRadius: 18, background: 'rgba(8,18,48,.86)', boxShadow: `0 0 46px ${accent}88`, color: '#fff', fontFamily: font, textAlign: 'center', overflow: 'hidden'}}><div style={{background: accent, color: '#071226', fontSize: 40, padding: '12px 0'}}>{title}</div><div style={{padding: '24px 20px', fontSize: 58, lineHeight: 1.25}}>{lines.map((l) => <div key={l}>{l}</div>)}</div></div></AbsoluteFill>);
