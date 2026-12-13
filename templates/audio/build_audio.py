"""
Original WWII comedic march score + procedural SFX + voice-ducked master mix for Ghost Army Short.
Pure numpy + wave (zero scipy dependency), 48 kHz stereo, 104.000 s exact length (3120 frames @ 30 fps).
"""
import json
import math
import os
import wave
import numpy as np

SR = 48000
DUR = 104.0
N = int(round(DUR * SR))
TAU = 2.0 * np.pi
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def ns(t):
    return int(round(t * SR))


def tt(dur):
    return np.arange(ns(dur), dtype=np.float64) / SR


def dbg(db):
    return 10.0 ** (db / 20.0)


def m2f(midi):
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


# ---------------- Pure-NumPy FFT Filters & Utilities ----------------
def fft_filter(x, lo=None, hi=None, roll=0.15):
    """Smooth zero-phase FFT bandpass / lowpass / highpass for 1D or 2D (ch, n) signals."""
    x = np.asarray(x, dtype=np.float64)
    n = x.shape[-1]
    X = np.fft.rfft(x, axis=-1)
    f = np.fft.rfftfreq(n, 1.0 / SR)
    H = np.ones_like(f)
    if lo is not None and lo > 0:
        H *= 1.0 / np.sqrt(1.0 + (lo / np.maximum(f, 1e-3)) ** 4)
    if hi is not None and hi < SR * 0.48:
        H *= 1.0 / np.sqrt(1.0 + (f / hi) ** 4)
    return np.fft.irfft(X * H, n=n, axis=-1)


def lp(x, f):
    return fft_filter(x, hi=f)


def hp(x, f):
    return fft_filter(x, lo=f)


def bp(x, lo, hi):
    return fft_filter(x, lo=lo, hi=hi)


def colored(n, r, slope=1.0):
    X = np.fft.rfft(r.standard_normal(n))
    f = np.maximum(np.fft.rfftfreq(n, 1.0 / SR), 20.0)
    X *= f ** (-slope / 2.0)
    y = np.fft.irfft(X, n=n)
    return y / (np.std(y) + 1e-12)


def fades(x, fin=0.004, fout=0.015):
    x = np.array(x, dtype=np.float64, copy=True)
    n = x.shape[-1]
    a, b = min(n, ns(fin)), min(n, ns(fout))
    if a > 0:
        u = np.linspace(0, 1, a)
        x[..., :a] *= 0.5 - 0.5 * np.cos(np.pi * u)
    if b > 0:
        u = np.linspace(1, 0, b)
        x[..., n - b:] *= 0.5 - 0.5 * np.cos(np.pi * u)
    return x


def st(x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        return np.stack([x, x])
    return x if x.shape[0] == 2 else np.concatenate([x, x])


def pan(x, p=0.0):
    th = (float(np.clip(p, -1.0, 1.0)) + 1.0) * np.pi / 4.0
    return np.stack([x * np.cos(th), x * np.sin(th)]) * np.sqrt(2.0)


def place(buf, x, t, gain=1.0):
    x = st(x)
    i = ns(t)
    a, b = max(0, i), min(buf.shape[1], i + x.shape[1])
    if b > a:
        buf[:, a:b] += gain * x[:, a - i:b - i]


def fft_convolve_st(x, ir):
    """Fast FFT stereo reverb convolution."""
    x = st(x)
    n = x.shape[1]
    m = ir.shape[1]
    L = 1 << int(math.ceil(math.log2(n + m)))
    out = np.zeros((2, n), dtype=np.float64)
    for c in range(2):
        y = np.fft.irfft(np.fft.rfft(x[c], L) * np.fft.rfft(ir[c], L), L)
        out[c] = y[:n]
    return out


def make_ir(rt60, seed):
    r = np.random.default_rng(seed)
    n = ns(rt60 * 1.1)
    t = np.arange(n) / SR
    ir = np.zeros((2, n))
    for ch in range(2):
        z = r.standard_normal(n) * np.exp(-6.91 * t / rt60)
        z = lp(z, 3600.0)
        z[:ns(0.015)] *= np.linspace(0, 1, ns(0.015))
        ir[ch] = z
    ir /= np.sqrt(np.sum(ir ** 2) / 2.0) + 1e-12
    return np.concatenate([np.zeros((2, ns(0.014))), ir], axis=1)


def rms_db(x):
    return 10.0 * np.log10(np.mean(x ** 2) + 1e-30)


def read_wav(path):
    with wave.open(path, "rb") as w:
        n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
        raw = w.readframes(n)
    if sw == 2:
        x = np.frombuffer(raw, "<i2").astype(np.float64) / 32768.0
    elif sw == 3:
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3).astype(np.int32)
        v = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)
        x = np.where(v >= 1 << 23, v - (1 << 24), v).astype(np.float64) / float(1 << 23)
    else:
        x = np.frombuffer(raw, "<i4").astype(np.float64) / float(1 << 31)
    return x.reshape(-1, ch).T, sr


def write_wav(path, x, bits=24):
    x = st(x)
    ch, n = x.shape
    if bits == 24:
        q = np.clip(np.round(x.T * 8388607.0), -8388608, 8388607).astype("<i4")
        data = np.ascontiguousarray(q).view(np.uint8).reshape(n, ch, 4)[:, :, :3].tobytes()
        sw = 3
    else:
        q = np.clip(np.round(x.T * 32767.0), -32768, 32767).astype("<i2")
        data = q.tobytes()
        sw = 2
    with wave.open(path, "wb") as w:
        w.setnchannels(ch)
        w.setsampwidth(sw)
        w.setframerate(SR)
        w.writeframes(data)


# ---------------- Synthesized Acoustic Instruments ----------------
def inst_tuba(freq, dur, vel, r):
    t = tt(dur + 0.08)
    f = freq * (1.0 - 0.015 * np.exp(-t / 0.025))
    ph = TAU * np.cumsum(f) / SR
    y = (1.0 * np.sin(ph) + 0.75 * np.sin(2 * ph) + 0.48 * np.sin(3 * ph)
         + 0.25 * np.sin(4 * ph) + 0.12 * np.sin(5 * ph))
    env = (1.0 - np.exp(-t / 0.018)) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.025))
    return fades(lp(y * env * vel * 0.42, 720.0), 0.005, 0.02)


def inst_horn(freq, dur, vel, r):
    t = tt(dur + 0.06)
    ph = TAU * freq * t + r.uniform(0, TAU)
    y = sum((1.0 / (k ** 1.15)) * np.sin(k * ph) for k in range(1, 9))
    env = (1.0 - np.exp(-t / 0.012)) * np.where(t < dur, np.exp(-t / 0.35), np.exp(-(t - dur) / 0.02))
    return fades(lp(y * env * vel * 0.24, 1800.0), 0.004, 0.015)


def inst_clarinet(freq, dur, vel, r):
    t = tt(dur + 0.05)
    vib = 1.0 + 0.005 * np.sin(TAU * 5.4 * t)
    ph = TAU * np.cumsum(freq * vib) / SR
    # odd harmonics dominate clarinet / cheeky woodwind
    y = (1.0 * np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.45 * np.sin(3 * ph)
         + 0.08 * np.sin(4 * ph) + 0.22 * np.sin(5 * ph) + 0.10 * np.sin(7 * ph))
    env = (1.0 - np.exp(-t / 0.014)) * np.where(t < dur, 0.88 + 0.12 * np.exp(-t / 0.12), np.exp(-(t - dur) / 0.018))
    return fades(bp(y * env * vel * 0.22, 220.0, 3400.0), 0.004, 0.012)


def inst_glock(freq, vel, r):
    dur = 0.65
    t = tt(dur)
    y = (np.exp(-t / 0.24) * np.sin(TAU * freq * t)
         + 0.42 * np.exp(-t / 0.09) * np.sin(TAU * freq * 2.756 * t)
         + 0.18 * np.exp(-t / 0.03) * np.sin(TAU * freq * 5.404 * t))
    click = bp(r.standard_normal(len(t)), 2500, 7000) * np.exp(-t / 0.002) * 0.25
    return fades((y + click) * vel * 0.25, 0.001, 0.04)


def inst_pluck(freq, vel, r, dur=0.55):
    t = tt(dur)
    ph = TAU * freq * t
    y = (np.exp(-t / 0.22) * np.sin(ph)
         + 0.55 * np.exp(-t / 0.11) * np.sin(2 * ph)
         + 0.25 * np.exp(-t / 0.05) * np.sin(3 * ph))
    thump = np.exp(-t / 0.015) * np.sin(TAU * freq * 1.5 * t) * 0.35
    return fades(lp((y + thump) * vel * 0.42, 1400.0), 0.002, 0.03)


def inst_snare(vel, r, dur=0.16):
    t = tt(dur)
    body = np.exp(-t / 0.028) * np.sin(TAU * np.cumsum(195.0 * (1.0 + 0.35 * np.exp(-t / 0.008))) / SR) * 0.65
    wires = bp(r.standard_normal(len(t)), 1400, 7500) * np.exp(-t / 0.045) * 0.85
    crack = hp(r.standard_normal(len(t)), 3500) * np.exp(-t / 0.004) * 0.4
    return fades((body + wires + crack) * vel * 0.32, 0.001, 0.02)


def inst_timpani(freq, vel, r):
    dur = 1.1
    t = tt(dur)
    f = freq * (1.0 + 0.18 * np.exp(-t / 0.025))
    ph = TAU * np.cumsum(f) / SR
    y = np.exp(-t / 0.35) * np.sin(ph) + 0.45 * np.exp(-t / 0.16) * np.sin(1.5 * ph) + 0.2 * np.exp(-t / 0.08) * np.sin(2.0 * ph)
    hit = lp(r.standard_normal(len(t)), 350) * np.exp(-t / 0.012) * 0.7
    return fades((y + hit) * vel * 0.55, 0.002, 0.08)


def inst_pad(midis, dur, vel):
    t = tt(dur + 0.4)
    y = np.zeros_like(t)
    for m in midis:
        f = m2f(m)
        y += (np.sin(TAU * f * t) + 0.35 * np.sin(TAU * f * 2 * t) + 0.15 * np.sin(TAU * f * 1.003 * t)) / len(midis)
    env = np.minimum(1.0, t / 0.25) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.25))
    return fades(lp(y * env * vel * 0.26, 1200.0), 0.05, 0.15)


# ---------------- Original Ghost Army Quirky March Score ----------------
CHORDS = {
    "Bb": (34, 41, [53, 58, 62]),
    "F":  (41, 36, [53, 57, 60]),
    "F7": (41, 36, [51, 57, 60]),
    "Gm": (43, 38, [55, 58, 62]),
    "Cm": (36, 43, [55, 60, 63]),
    "Eb": (39, 46, [55, 58, 63]),
    "Dm": (38, 45, [53, 57, 62]),
    "D7": (38, 45, [54, 57, 60]),
}

# Cheeky playful 4-bar march motif (Bb major, 120 bpm: Q = 0.5 s)
MARCH_MEL = [
    (0.0, 0.4, 70), (0.5, 0.4, 74), (1.0, 0.35, 77), (1.5, 0.35, 74),
    (2.0, 0.4, 79), (2.5, 0.4, 77), (3.0, 0.8, 74),
    (4.0, 0.4, 75), (4.5, 0.4, 74), (5.0, 0.4, 72), (5.5, 0.4, 70),
    (6.0, 0.4, 69), (6.5, 0.4, 72), (7.0, 0.8, 70),
]
SNEAK_MEL = [
    (0.0, 0.25, 67), (0.5, 0.25, 70), (1.0, 0.25, 73), (1.5, 0.25, 74),
    (2.0, 0.25, 73), (2.5, 0.25, 70), (3.0, 0.5, 67),
    (4.0, 0.25, 72), (4.5, 0.25, 75), (5.0, 0.25, 74), (5.5, 0.25, 72),
    (6.0, 0.25, 70), (6.5, 0.25, 69), (7.0, 0.5, 67),
]


def build_music():
    r = np.random.default_rng(1944)
    buf = np.zeros((2, N), dtype=np.float64)
    Q = 0.5

    def add_bar(t0, ch_name, style="march", vel=0.75):
        oom0, oom1, pah = CHORDS[ch_name]
        for b in range(4):
            tb = t0 + b * Q
            if style == "march":
                place(buf, pan(inst_tuba(m2f(oom0 if b % 2 == 0 else oom1), 0.26, vel, r), -0.15), tb)
                for k, m in enumerate(pah):
                    place(buf, pan(inst_horn(m2f(m), 0.14, vel * 0.55, r), 0.28 - 0.1 * k), tb + Q * 0.5)
                place(buf, pan(inst_snare(vel * (0.95 if b in (1, 3) else 0.55), r), 0.1), tb)
                if b in (0, 2):
                    place(buf, pan(inst_snare(vel * 0.35, r), 0.1), tb + Q * 0.75)
            elif style == "sneak":
                place(buf, pan(inst_pluck(m2f(oom0 + 12 if b % 2 == 0 else oom1 + 12), vel * 0.9, r), -0.15), tb)
                if b in (1, 3):
                    place(buf, pan(inst_snare(vel * 0.35, r, 0.08), 0.15), tb)
            elif style == "night":
                if b in (0, 2):
                    place(buf, pan(inst_timpani(m2f(oom0 + 12), vel * 0.75, r), -0.1), tb)
                place(buf, pan(inst_pluck(m2f(oom0 + 12), vel * 0.65, r, 0.35), 0.15), tb + Q * 0.5)
            elif style == "tense":
                place(buf, pan(inst_tuba(m2f(oom0), 0.2, vel * 0.9, r), -0.1), tb)
                for s in range(4):
                    place(buf, pan(inst_snare(vel * (0.45 + 0.1 * s), r, 0.10), 0.08), tb + s * Q / 4)
            elif style == "waltz":
                place(buf, pan(inst_pluck(m2f(oom0 + 12), vel * 0.85, r), -0.1), tb)
                if b in (1, 3):
                    for k, m in enumerate(pah):
                        place(buf, pan(inst_glock(m2f(m + 12), vel * 0.42, r), 0.2 - 0.15 * k), tb)

    # 1. Hook (0.0 - 5.35s): punchy march -> stops abruptly on balloon poke!
    for i, ch in enumerate(["Bb", "F", "Gm"]):
        add_bar(i * 2.0, ch, "march", 0.82)
    for dt, d, m in MARCH_MEL:
        if dt < 5.2:
            place(buf, pan(inst_clarinet(m2f(m), d, 0.75, r), 0.18), dt)
            place(buf, pan(inst_glock(m2f(m + 12), 0.5, r), -0.28), dt)
    # Hard stop right at 5.36s for the balloon poke joke!
    a_cut = ns(5.36)
    buf[:, a_cut:ns(5.40)] *= np.linspace(1, 0, ns(5.40) - a_cut)[None, :]
    buf[:, ns(5.40):] = 0.0
    # Flash brass button hit at 9.33s!
    for m in [46, 53, 58, 62, 65]:
        place(buf, pan(inst_horn(m2f(m), 0.24, 0.95, r), (m - 56) / 20), 9.33)
    place(buf, pan(inst_timpani(m2f(46), 0.9, r), 0.0), 9.33)

    # 2. Ghost Army & Artists (9.6 - 25.4s): bright jaunty march
    prog1 = ["Bb", "F", "Gm", "Eb", "Bb", "F7", "Cm", "F7"]
    for i, ch in enumerate(prog1):
        tb = 9.6 + i * 2.0
        add_bar(tb, ch, "march", 0.72)
    for rep_i in range(2):
        base = 9.6 + rep_i * 8.0
        for dt, d, m in MARCH_MEL:
            if base + dt < 25.3:
                place(buf, pan(inst_clarinet(m2f(m), d, 0.65, r), 0.2), base + dt)
                place(buf, pan(inst_glock(m2f(m + 12), 0.45, r), -0.25), base + dt)

    # 3. Inflating & Lifting Tank + Sloppy Camo (25.6 - 48.6s): cheeky sneaky groove
    prog2 = ["Gm", "Cm", "D7", "Gm", "Gm", "Eb", "Cm", "D7", "Gm", "Cm", "D7", "Gm"]
    for i, ch in enumerate(prog2):
        tb = 25.6 + i * 2.0
        if tb < 48.4:
            add_bar(tb, ch, "sneak" if i < 6 else "march", 0.68)
    for rep_i in range(3):
        base = 25.6 + rep_i * 8.0
        for dt, d, m in SNEAK_MEL:
            if base + dt < 48.2:
                place(buf, pan(inst_clarinet(m2f(m), d, 0.62, r), 0.22), base + dt)
                if rep_i == 1:
                    place(buf, pan(inst_glock(m2f(m + 12), 0.4, r), -0.25), base + dt)

    # 48.6 - 50.8s: brief deadpan pause for "Padahal isinya cuma angin!"

    # 4. Night 500W Speakers & Morse Radio (50.8 - 62.0s): deep moody stealth pulse
    prog3 = ["Gm", "Gm", "Cm", "D7", "Gm", "Eb"]
    for i, ch in enumerate(prog3):
        tb = 50.8 + i * 2.0
        if tb < 61.8:
            add_bar(tb, ch, "night", 0.72)
            place(buf, inst_pad(CHORDS[ch][2], 1.9, 0.45), tb)

    # 5. 400m Frontline Standoff (62.0 - 73.2s): rising snare tension -> comedic relief
    for i, ch in enumerate(["Cm", "D7", "Gm"]):
        add_bar(62.0 + i * 2.0, ch, "tense", 0.72 + 0.08 * i)
    for i, ch in enumerate(["Bb", "F7", "Gm"]):
        add_bar(68.0 + i * 2.0, ch, "sneak", 0.65)

    # 6. Confirmation Bias & Gossip Analogy (73.4 - 86.4s): quirky explainer music-box/pizzicato
    prog4 = ["Bb", "Gm", "Cm", "F7", "Bb", "Eb", "F7"]
    for i, ch in enumerate(prog4):
        tb = 73.4 + i * 2.0
        if tb < 86.2:
            add_bar(tb, ch, "waltz", 0.68)
            place(buf, inst_pad(CHORDS[ch][2], 1.9, 0.35), tb)
    for dt, d, m in MARCH_MEL:
        place(buf, pan(inst_glock(m2f(m + 12), 0.45, r), 0.22), 75.4 + dt * 1.1)

    # 7. 25,000 Lives Saved Triumph (86.6 - 90.8s): proud warm golden march!
    for i, ch in enumerate(["Bb", "F"]):
        add_bar(86.6 + i * 2.0, ch, "march", 0.85)
    for dt, d, m in MARCH_MEL[:7]:
        place(buf, pan(inst_horn(m2f(m), d, 0.75, r), 0.15), 86.6 + dt)
        place(buf, pan(inst_glock(m2f(m + 12), 0.55, r), -0.25), 86.6 + dt)

    # 8. Archive Vault Locked 50 Years -> 1996 Unlock (91.0 - 97.6s)
    place(buf, inst_pad([46, 53, 57, 60], 5.2, 0.55), 91.0)
    place(buf, pan(inst_timpani(m2f(38), 0.95, r), 0.0), 92.60)
    # Shimmering glockenspiel unlock arpeggio at 96.25s!
    for j, m in enumerate([70, 74, 77, 82, 86, 89, 94]):
        place(buf, pan(inst_glock(m2f(m), 0.62, r), -0.3 + 0.1 * j), 96.25 + j * 0.09)
    for m in [46, 53, 58, 62, 65]:
        place(buf, pan(inst_horn(m2f(m), 0.8, 0.7, r), (m - 56) / 22), 96.25)

    # 9. Finale (97.6 - 103.9s): light buoyant groove + clean final Bb chord!
    for i, ch in enumerate(["Bb", "Eb", "F7"]):
        add_bar(97.6 + i * 2.0, ch, "sneak", 0.68)
    for dt, d, m in MARCH_MEL[:8]:
        if 97.6 + dt < 102.6:
            place(buf, pan(inst_clarinet(m2f(m), d, 0.58, r), 0.2), 97.6 + dt)
    # Final buoyant Bb chord on "angin!" (103.0s)
    for m in [46, 58, 62, 65, 70]:
        place(buf, pan(inst_horn(m2f(m), 0.85, 0.72, r), (m - 58) / 20), 102.95)
    place(buf, pan(inst_glock(m2f(94), 0.7, r), 0.25), 102.95)
    place(buf, pan(inst_tuba(m2f(34), 0.75, 0.8, r), -0.1), 102.95)

    # Light concert-hall glue reverb
    hall = make_ir(1.1, 42)
    buf = buf + 0.22 * fft_convolve_st(buf, hall)
    return fades(hp(buf, 32.0), 0.01, 0.12)


# ---------------- Custom Procedural WWII Ghost Army SFX ----------------
def sfx_whoosh(dur, r, f0=350, f1=1900):
    t = tt(dur)
    nz = colored(len(t), r, 0.6)
    env = np.sin(np.pi * t / dur) ** 1.8
    return fades(bp(nz, f0, f1) * env * 0.45, 0.01, 0.03)


def sfx_balloon_deflate(dur, r):
    """Comedic rubber balloon squeal + sputtering air hiss!"""
    t = tt(dur)
    f = 780.0 * np.exp(-t * 1.15) + 190.0 + 75.0 * np.sin(TAU * 11.0 * t)
    ph = TAU * np.cumsum(f) / SR
    squeal = (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.exp(-t / 0.9) * 0.35
    hiss = bp(r.standard_normal(len(t)), 1400, 6200) * (0.4 + 0.6 * np.exp(-t / 0.8)) * 0.42
    pop = lp(r.standard_normal(len(t)), 600) * np.exp(-t / 0.018) * 1.2
    return fades(pop + squeal + hiss, 0.002, 0.12)


def sfx_inflate(dur, r):
    """Air compressor chug-chug + rising rubber stretch + bouncy boing!"""
    t = tt(dur)
    chug = (0.5 + 0.5 * np.sin(TAU * 7.5 * t)) * bp(r.standard_normal(len(t)), 180, 1800) * 0.38
    air = bp(r.standard_normal(len(t)), 1600, 5200) * 0.22
    # bouncy boing at the end
    bt = np.maximum(0.0, t - (dur - 0.55))
    boing_m = (t >= dur - 0.55).astype(float)
    bf = 160.0 + 95.0 * np.sin(TAU * 7.5 * bt) * np.exp(-bt * 4.0)
    boing = boing_m * np.sin(TAU * np.cumsum(bf) / SR) * np.exp(-bt / 0.28) * 0.45
    return fades(chug + air + boing, 0.05, 0.08)


def sfx_ding(r):
    """Crisp bright lightbulb 'AHA!' cartoon chime!"""
    t = tt(0.9)
    y = (np.exp(-t / 0.32) * np.sin(TAU * 1760.0 * t)
         + 0.45 * np.exp(-t / 0.18) * np.sin(TAU * 3520.0 * t)
         + 0.22 * np.exp(-t / 0.08) * np.sin(TAU * 5280.0 * t))
    return fades(y * 0.42, 0.001, 0.08)


def sfx_morse_seq(dur, r):
    """Authentic 750 Hz military radio Morse code beeps + vintage static."""
    n = ns(dur)
    t = np.arange(n) / SR
    env = np.zeros(n)
    # "GHOST" pattern repeating
    pattern = [0.16, 0.16, 0.06, 0.06, 0.06, 0.16, 0.06, 0.16, 0.06, 0.06, 0.16]
    tm = 0.08
    idx = 0
    while tm < dur - 0.2:
        L = pattern[idx % len(pattern)]
        a, b = ns(tm), min(n, ns(tm + L))
        if b > a:
            w = np.ones(b - a)
            rf = min(ns(0.006), len(w) // 3)
            if rf > 1:
                w[:rf] = np.linspace(0, 1, rf)
                w[-rf:] = np.linspace(1, 0, rf)
            env[a:b] = w
        tm += L + (0.09 if idx % 3 else 0.18)
        idx += 1
    tone = np.sin(TAU * 760.0 * t) * env * 0.28
    static = bp(r.standard_normal(n), 900, 4200) * 0.06
    return fades(tone + static, 0.03, 0.08)


def sfx_tank_rumble(dur, r, loud=1.0):
    t = tt(dur)
    diesel = (np.sin(TAU * 46.0 * t) + 0.65 * np.sin(TAU * 92.0 * t) + 0.35 * np.sin(TAU * 138.0 * t))
    diesel *= 0.6 + 0.4 * np.sin(TAU * 12.0 * t)
    grit = lp(colored(len(t), r, 1.2), 420.0) * 0.65
    return fades((diesel * 0.22 + grit * 0.35) * loud, 0.12, 0.25)


def sfx_plane_drone(dur, r):
    t = tt(dur)
    # slight Doppler pitch glide as plane flies overhead
    f = 118.0 - 24.0 * (t / dur)
    ph = TAU * np.cumsum(f) / SR
    prop = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(4 * ph))
    air = bp(colored(len(t), r, 0.8), 220, 1200) * 0.35
    env = np.sin(np.pi * t / dur) ** 0.7
    return fades((prop * 0.22 + air) * env, 0.1, 0.2)


def sfx_padlock_slam(r):
    t = tt(1.2)
    thud = np.exp(-t / 0.14) * np.sin(TAU * np.cumsum(68.0 * (1.0 + 0.5 * np.exp(-t / 0.02))) / SR) * 0.9
    clang = (np.exp(-t / 0.35) * np.sin(TAU * 420.0 * t)
             + 0.65 * np.exp(-t / 0.22) * np.sin(TAU * 1180.0 * t)
             + 0.45 * np.exp(-t / 0.10) * np.sin(TAU * 2650.0 * t)) * 0.5
    crack = bp(r.standard_normal(len(t)), 800, 6000) * np.exp(-t / 0.008) * 0.8
    return fades(thud + clang + crack, 0.001, 0.1)


def sfx_padlock_open(r):
    t = tt(0.9)
    click = bp(r.standard_normal(len(t)), 1500, 7000) * np.exp(-t / 0.006) * 0.75
    spring = (np.exp(-t / 0.25) * np.sin(TAU * 980.0 * t) + 0.5 * np.exp(-t / 0.15) * np.sin(TAU * 1960.0 * t)) * 0.45
    return fades(click + spring, 0.001, 0.1)


def sfx_pump(dur, r):
    """Comedic bicycle tire pump squeaks!"""
    n = ns(dur)
    out = np.zeros(n)
    tm = 0.0
    while tm < dur - 0.35:
        t = tt(0.32)
        s = bp(r.standard_normal(len(t)), 1400, 4800) * np.sin(np.pi * t / 0.32) ** 1.5 * 0.38
        s += np.sin(TAU * (520 + 240 * t / 0.32) * t) * np.sin(np.pi * t / 0.32) * 0.12
        k = ns(tm)
        L = min(len(s), n - k)
        out[k:k + L] += s[:L]
        tm += 0.42
    return fades(out, 0.02, 0.05)


def build_sfx():
    r = np.random.default_rng(1945)
    buf = np.zeros((2, N), dtype=np.float64)

    # Hook: deceptive tank rumble -> balloon poke deflate -> zippy float -> flash whoosh
    place(buf, pan(sfx_tank_rumble(4.8, r, 0.7), 0.0), 0.1)
    place(buf, pan(sfx_balloon_deflate(2.2, r), 0.15), 5.38, 1.15)
    place(buf, pan(sfx_balloon_deflate(1.3, r), -0.15), 7.85, 0.85)
    place(buf, pan(sfx_whoosh(0.45, r, 450, 2600), 0.0), 9.18, 1.2)

    # Artist lineup whip whooshes
    for wt, wp in [(20.7, -0.3), (21.9, 0.3), (23.2, -0.25), (24.1, 0.25)]:
        place(buf, pan(sfx_whoosh(0.30, r, 500, 2400), wp), wt, 0.85)

    # Compressor inflating rubber tank
    place(buf, pan(sfx_inflate(2.9, r), -0.2), 28.95, 1.05)

    # 4 GIs carrying tank past shocked villagers: light steps + shock whoosh
    place(buf, pan(sfx_whoosh(0.35, r, 400, 2000), 0.2), 35.6, 0.75)

    # Recon plane overhead + AHA lightbulb ding!
    place(buf, pan(sfx_plane_drone(5.2, r), 0.0), 43.2, 0.85)
    place(buf, pan(sfx_ding(r), 0.25), 45.95, 1.1)

    # Deadpan balloon valve air hiss ("cuma angin!")
    place(buf, pan(sfx_balloon_deflate(1.6, r), 0.0), 48.8, 0.75)

    # Night 500W speaker trucks: massive amplified tank roar!
    place(buf, pan(sfx_padlock_open(r), 0.0), 50.85, 0.7)  # amp switch click
    place(buf, pan(sfx_tank_rumble(7.0, r, 1.25), 0.0), 50.92, 1.0)

    # Night Morse radio tent beeps!
    place(buf, pan(sfx_morse_seq(3.8, r), 0.25), 58.1, 0.95)

    # 400m Frontline: Panzer rumble + bicycle tire pump squeaks!
    place(buf, pan(sfx_tank_rumble(5.8, r, 0.8), -0.35), 62.2, 0.85)
    place(buf, pan(sfx_pump(3.2, r), 0.25), 69.5, 0.95)

    # Confirmation bias & gossip 100% lightbulb ding!
    place(buf, pan(sfx_whoosh(0.32, r, 400, 2200), 0.0), 82.8, 0.8)
    place(buf, pan(sfx_ding(r), -0.2), 84.95, 1.1)

    # Archive vault slam & 1996 unlock!
    place(buf, pan(sfx_padlock_slam(r), 0.0), 92.60, 1.35)
    place(buf, pan(sfx_padlock_open(r), 0.0), 96.25, 1.15)
    place(buf, pan(sfx_whoosh(0.55, r, 350, 2000), 0.0), 96.25, 0.9)

    # Finale balloon floating gentle breeze whoosh
    place(buf, pan(sfx_whoosh(1.4, r, 260, 1100), 0.0), 101.3, 0.75)

    hall = make_ir(0.85, 99)
    buf = buf + 0.16 * fft_convolve_st(buf, hall)
    return fades(hp(buf, 30.0), 0.01, 0.12)


# ---------------- Speech Ducking & Master Limiter ----------------
def duck_curve(words, depth_db=-4.5, pre=0.08, post=0.14, att=0.06, rel=0.38):
    ctrl = 500
    nc = int(DUR * ctrl) + 2
    va = np.zeros(nc)
    for w in words:
        s, e = float(w["s"]), float(w["e"])
        va[max(0, int((s - pre) * ctrl)): min(nc, int((e + post) * ctrl))] = 1.0
    ka = 1.0 - np.exp(-1.0 / (att * ctrl))
    kr = 1.0 - np.exp(-1.0 / (rel * ctrl))
    env = np.zeros(nc)
    e = 0.0
    for i in range(nc):
        t = va[i]
        e += (t - e) * (ka if t > e else kr)
        env[i] = e
    return np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, depth_db * env)


def soft_limiter(x, ceil_db=-1.2):
    c = dbg(ceil_db)
    pk = np.max(np.abs(x), axis=0)
    # Smooth envelope peak detection (10ms window via cumsum box filter)
    w = ns(0.008)
    g_raw = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    # block-min downsampled lookahead for fast pure-numpy limiting
    blk = max(1, w // 2)
    pad = (blk - (N % blk)) % blk
    gp = np.pad(g_raw, (0, pad), constant_values=1.0).reshape(-1, blk).min(axis=1)
    # smooth release across blocks
    for i in range(1, len(gp)):
        gp[i] = min(gp[i], gp[i - 1] + 0.06 * (1.0 - gp[i - 1]))
    g_full = np.interp(np.arange(N), np.arange(len(gp)) * blk + blk * 0.5, gp)
    y = x * g_full[None, :]
    # safety hard clip at ceiling
    return np.clip(y, -c, c)


def main():
    voice_path = os.path.join(ROOT, "voice", "voice.wav")
    words_path = os.path.join(ROOT, "voice", "words.json")
    words = json.load(open(words_path, encoding="utf-8"))

    vx, sr = read_wav(voice_path)
    assert sr == SR, f"Expected 48kHz, got {sr}"
    v_mono = vx[0] if vx.shape[0] == 1 else vx.mean(axis=0)
    v = np.zeros(N, dtype=np.float64)
    v[: min(N, len(v_mono))] = v_mono[:N]
    v = st(v)
    v_rms = rms_db(v)
    print(f"Voice loaded: {len(v_mono)/SR:.3f}s, RMS {v_rms:.2f} dBFS")

    m_raw = build_music()
    s_raw = build_sfx()

    # Duck music cleanly under speech and balance relative to voice
    dk = duck_curve(words, depth_db=-4.8)
    m_d = m_raw * dbg(dk)[None, :]
    m = m_d * dbg((v_rms - 12.5) - rms_db(m_d))

    # Balance SFX cleanly (-13.5 dB RMS relative to voice so impacts pop without drowning speech)
    s = s_raw * dbg((v_rms - 14.5) - rms_db(s_raw))

    mix0 = v + m + s
    # Master gain to target ~ -15 dB RMS / -15 LUFS
    G = -16.2 - rms_db(mix0)
    y = soft_limiter(mix0 * dbg(G), ceil_db=-1.2)
    y = fades(y, 0.0, 0.05)

    out_mix = os.path.join(HERE, "mix.wav")
    write_wav(out_mix, y, bits=24)
    write_wav(os.path.join(HERE, "stem_voice.wav"), np.clip(v * dbg(G), -1, 1), bits=16)
    write_wav(os.path.join(HERE, "stem_music.wav"), np.clip(m * dbg(G), -1, 1), bits=16)
    write_wav(os.path.join(HERE, "stem_sfx.wav"), np.clip(s * dbg(G), -1, 1), bits=16)
    peak_db = 20.0 * np.log10(np.max(np.abs(y)) + 1e-12)
    print(f"Wrote {out_mix}: {DUR:.3f}s, RMS {rms_db(y):.2f} dBFS, peak {peak_db:.2f} dBFS")


if __name__ == "__main__":
    main()
