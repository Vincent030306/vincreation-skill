// Perakitan akhir: frame Blender + narasi + caption + SFX yang dikunci ke nomor frame.
import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, interpolate, registerRoot, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Fredoka';
import {Captions, Flash, SpeedLines, Word} from './Overlay';
import tl from '../public/timeline.json';
import sfx from '../public/sfx.json';
const {fontFamily} = loadFont('normal', {weights: ['700'], subsets: ['latin']});
type Sfx = {f: number; s: string; v: number; r?: number};
type Fx = {flash?: number[]; garis?: [number, number][]; caption?: [number, number][]; musik?: {s: string; dari: number; sampai: number; v: number}[]; bunyi: Sfx[]};
const X = sfx as unknown as Fx, T = tl as unknown as {fps: number; frames: number; words: Word[]};
export const Final: React.FC = () => {
  const f = useCurrentFrame(), t = f / T.fps;
  return <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile(`frames/${String(f).padStart(4, '0')}.jpg`)} style={{width: '100%', height: '100%'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 65% at 50% 47%, transparent 55%, rgba(4,4,24,.42) 100%)'}} />
    {(X.garis ?? []).map(([a, b]) => f >= a && f < b ? <SpeedLines key={a} frame={f} opacity={0.32 * (1 - (f - a) / (b - a))} /> : null)}
    {(X.flash ?? []).map((a) => <Flash key={a} t={(f - a) / T.fps} color="#fff0c8" peak={0.42} dur={0.13} />)}
    <Captions t={t} words={T.words} font={fontFamily} y={(X.caption ?? []).reduce((y, [dari, v]) => (f >= dari ? v : y), 0.7)} size={96} />
    <Audio src={staticFile('voice.mp3')} />
    <Audio src={staticFile('sfx/night.wav')} volume={0.14} loop />
    {(X.musik ?? []).map((m) => <Sequence key={m.dari} from={m.dari} durationInFrames={m.sampai - m.dari}><Audio src={staticFile(`sfx/${m.s}.wav`)} volume={(q) => m.v * interpolate(q, [0, 6, m.sampai - m.dari - 8, m.sampai - m.dari], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>)}
    {X.bunyi.map((b, i) => <Sequence key={i} from={Math.max(0, b.f)}><Audio src={staticFile(`sfx/${b.s}.wav`)} volume={b.v} playbackRate={b.r ?? 1} /></Sequence>)}
  </AbsoluteFill>;
};
if (!(globalThis as {__skillNoRoot?: boolean}).__skillNoRoot) registerRoot(() => <Composition id="Final" component={Final} width={1080} height={1920} fps={T.fps} durationInFrames={T.frames} />);
