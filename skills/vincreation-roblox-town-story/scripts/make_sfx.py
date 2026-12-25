"""Buat SFX, ambience, dan musik alas sendiri dari nol (bebas lisensi). Butuh numpy.

Pakai: python make_sfx.py public/sfx --music 90
"""
import argparse, wave
from pathlib import Path
import numpy as np

SR = 44100; R = np.random.default_rng(7)
T = lambda d: np.arange(int(SR * d)) / SR
def bp(x, lo, hi):  # band-pass lewat FFT
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F * ((f > lo) & (f < hi)), len(x))
def sweep(f0, f1, d, p=1.0): t = T(d); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / d) ** p) / SR)
def save(path, x, peak=0.85):
    x = x / (np.abs(x).max() + 1e-9) * peak; f = min(200, len(x) // 4); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    with wave.open(str(path), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())

def whoosh(d=0.42):
    t = T(d); u = t / d; n = R.normal(size=len(t)); return (bp(n, 300, 1600) * (1 - u) + bp(n, 1500, 7000) * u * 0.8) * np.sin(np.pi * u ** 0.7) ** 2
def impact(d=1.1):
    t = T(d); return sweep(120, 34, d, 0.35) * np.exp(-4.2 * t) + 0.5 * bp(R.normal(size=len(t)), 60, 2600) * np.exp(-22 * t) + 0.12 * bp(R.normal(size=len(t)), 100, 900) * np.exp(-4 * t)
def pop(d=0.13): return sweep(320, 980, d, 0.5) * np.exp(-26 * T(d))
def sparkle(d=1.1):
    x = np.zeros(int(SR * d))
    for i, f in enumerate([1568, 2093, 2637, 3136, 4186]):
        s = int(SR * i * 0.065); t = T(d)[: len(x) - s]; x[s:] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-6.5 * t)
    return x
def crackle(d=1.0):  # percikan api: klik acak yang makin jarang
    x = np.zeros(int(SR * d))
    for _ in range(95):
        s = int(len(x) * R.random() ** 1.9 * 0.93); n = int(SR * R.uniform(0.002, 0.009)); e = min(len(x), s + n); x[s:e] += R.normal(size=e - s) * np.exp(-np.linspace(0, 6, e - s)) * R.uniform(0.3, 1)
    return bp(x, 1200, 13000) + 0.12 * bp(R.normal(size=len(x)), 3000, 9000) * np.exp(-5 * T(d))
def riser(d=1.6): t = T(d); u = t / d; return (sweep(140, 760, d, 2.2) * 0.35 + bp(R.normal(size=len(t)), 500, 6000) * 0.8) * u ** 2.4
def step(d=0.12): t = T(d); return bp(R.normal(size=len(t)), 90, 1100) * np.exp(-42 * t) + 0.6 * np.sin(2 * np.pi * 88 * t) * np.exp(-38 * t)
def night(d=12):
    t = T(d); x = bp(R.normal(size=len(t)), 120, 520) * 0.22
    for f, r, ph in ((4300, 2.1, 0), (4750, 1.6, 0.4)): x += 0.05 * np.sin(2 * np.pi * f * t) * (np.sin(2 * np.pi * 28 * t) > 0) * (np.sin(2 * np.pi * r * t + ph) > 0.55)
    return x
def note(f, d, kind):
    t = T(d)
    if kind == "pluck": return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) + 0.15 * np.sin(6 * np.pi * f * t)) * np.exp(-6 * t)
    return sum(np.sin(2 * np.pi * f * k * (1 + dt) * t) / k for k in (1, 2, 3) for dt in (-0.003, 0.003)) * np.sin(np.pi * t / d) ** 0.7
def bed(sec, mode):  # playful = petikan mayor 118 bpm, tense = dengung minor + detak
    x = np.zeros(int(SR * (sec + 4))); add = lambda s, y, g: x.__setitem__(slice(int(s * SR), int(s * SR) + len(y)), x[int(s * SR): int(s * SR) + len(y)] + y * g)
    H = lambda n: 440 * 2 ** ((n - 69) / 12)
    if mode == "playful":
        b = 60 / 118; ch = [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)]; i = 0
        while i * b / 2 < sec:
            c = ch[(i // 8) % 4]; add(i * b / 2, note(H(c[[0, 2, 1, 2, 0, 1, 2, 1][i % 8]] + 12), 0.5, "pluck"), 0.3)
            if i % 4 == 0: add(i * b / 2, note(H(c[0] - 12), 0.8, "pluck"), 0.55)
            if i % 4 == 2: add(i * b / 2, bp(R.normal(size=int(SR * 0.05)), 5000, 12000) * np.exp(-60 * T(0.05)), 0.25)
            i += 1
    else:
        i = 0
        while i * 4 < sec: [add(i * 4, note(H(n), 5, "pad"), 0.16) for n in [(38, 45, 50, 53), (36, 43, 48, 51)][i % 2]]; i += 1
        for k in range(int(sec / 1.05)): [add(k * 1.05 + o, np.sin(2 * np.pi * 48 * T(0.2)) * np.exp(-20 * T(0.2)), g) for o, g in ((0, 0.8), (0.24, 0.5))]
    return x[: int(SR * sec)]

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("out"); ap.add_argument("--music", type=float, default=0); a = ap.parse_args()
    o = Path(a.out); o.mkdir(parents=True, exist_ok=True)
    for f in (whoosh, impact, pop, sparkle, crackle, riser, step, night): save(o / f"{f.__name__}.wav", f())
    if a.music: [save(o / f"bed_{m}.wav", bed(a.music, m), 0.7) for m in ("playful", "tense")]
    print("OK:", ", ".join(sorted(p.name for p in o.glob("*.wav"))))
