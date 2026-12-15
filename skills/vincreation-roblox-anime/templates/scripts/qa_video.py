"""
Portable frame-by-frame QA + exact ITU-R BS.1770-4 LUFS + contact sheets for VinCreation Skill.
Works cross-platform (Windows/macOS/Linux) with either system FFmpeg OR Remotion's stripped bundled FFmpeg.

Usage:
  python scripts/qa_video.py <final.mp4> <qa_out_dir> [shots.json]
"""
import glob
import json
import os
import shutil
import subprocess
import sys
import wave
import numpy as np
from PIL import Image, ImageDraw


def find_binary(name: str, env_key: str) -> str:
    env_val = os.environ.get(env_key)
    if env_val and os.path.isfile(env_val):
        return env_val
    exe = f"{name}.exe" if os.name == "nt" else name
    # Search upward from CWD for Remotion's bundled compositor binary
    cur = os.path.abspath(os.getcwd())
    for _ in range(4):
        for pat in (
            os.path.join(cur, "node_modules", "@remotion", "compositor-*", exe),
            os.path.join(cur, "node_modules", "@remotion", "compositor-*", name),
        ):
            hits = glob.glob(pat)
            if hits:
                return hits[0]
        parent = os.path.dirname(cur)
        if parent == cur:
            break
        cur = parent
    sys_bin = shutil.which(name)
    if sys_bin:
        return sys_bin
    raise FileNotFoundError(
        f"Could not locate {name}. Install ffmpeg on PATH, run inside a Remotion project, or set {env_key}."
    )


def main():
    if len(sys.argv) < 3:
        print("Usage: python scripts/qa_video.py <final.mp4> <qa_out_dir> [shots.json]")
        sys.exit(1)

    ffmpeg = find_binary("ffmpeg", "FFMPEG_PATH")
    ffprobe = find_binary("ffprobe", "FFPROBE_PATH")

    vid, out = sys.argv[1], sys.argv[2]
    meta = json.load(open(sys.argv[3], encoding="utf-8")) if len(sys.argv) > 3 else {}
    shots = meta.get("shots", [])
    planned = set()
    for a, b in meta.get("xfade", []) + meta.get("planned", []) + ([meta["flash"]] if "flash" in meta else []):
        planned.update(range(a - 1, b + 2))
    for s in shots:
        planned.update((s["a"] - 1, s["a"], s["a"] + 1))

    os.makedirs(out, exist_ok=True)
    run = lambda *a: subprocess.run(a, capture_output=True, text=True, check=True)
    R = []

    pr = json.loads(
        run(
            ffprobe,
            "-v",
            "error",
            "-show_entries",
            "stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration",
            "-of",
            "json",
            vid,
        ).stdout
    )
    v = next(s for s in pr["streams"] if s["codec_type"] == "video")
    au = [s for s in pr["streams"] if s["codec_type"] == "audio"]
    R.append(
        f"SPECS {v['width']}x{v['height']} {v['r_frame_rate']} fps, {v.get('nb_frames')} frames, "
        f"{float(pr['format']['duration']):.3f} s; audio: "
        + (", ".join(f"{s['codec_name']} {s['sample_rate']} Hz {s['channels']}ch" for s in au) if au else "NONE")
    )

    sils = []
    if au:
        # Decode 48kHz stereo PCM via temp WAV (compatible with stripped Remotion ffmpeg builds)
        tmp_wav = os.path.join(out, "_qa_audio.wav")
        subprocess.run(
            [ffmpeg, "-y", "-v", "error", "-i", vid, "-map", "0:a:0", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", tmp_wav],
            check=True,
        )
        with wave.open(tmp_wav, "rb") as wf:
            n_s = wf.getnframes()
            s = np.frombuffer(wf.readframes(n_s), dtype=np.int16).reshape(-1, 2).astype(np.float64) / 32768.0
        try:
            os.remove(tmp_wav)
        except OSError:
            pass

        sr = 48000
        peak_db = 20.0 * np.log10(np.max(np.abs(s)) + 1e-12)
        rms_db = 20.0 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-12)

        # Exact 48kHz ITU-R BS.1770-4 digital biquads in frequency domain
        freqs = np.fft.rfftfreq(n_s, 1.0 / sr)
        z1 = np.exp(-1j * 2.0 * np.pi * freqs / sr)
        z2 = z1 * z1
        H1 = (1.53512485958697 - 2.69169618940638 * z1 + 1.19839281085285 * z2) / (
            1.0 - 1.69065929318241 * z1 + 0.73248077421585 * z2
        )
        H2 = (1.0 - 2.0 * z1 + 1.0 * z2) / (1.0 - 1.99004745483398 * z1 + 0.99007225036621 * z2)
        HK = H1 * H2
        ks = np.column_stack([np.fft.irfft(np.fft.rfft(s[:, c]) * HK, n=n_s) for c in range(2)])

        bs = int(0.4 * sr)
        step = int(0.1 * sr)
        z_blocks = np.array([np.sum(np.mean(ks[i : i + bs] ** 2, axis=0)) for i in range(0, n_s - bs + 1, step)])
        l_blocks = -0.691 + 10.0 * np.log10(z_blocks + 1e-12)
        g1 = z_blocks[l_blocks > -70.0]
        l1 = -0.691 + 10.0 * np.log10(np.mean(g1) + 1e-12)
        g2 = g1[(-0.691 + 10.0 * np.log10(g1 + 1e-12)) > (l1 - 10.0)]
        lufs = -0.691 + 10.0 * np.log10(np.mean(g2) + 1e-12)
        R.append(f"LOUDNESS I: {lufs:.2f} LUFS | RMS: {rms_db:.2f} dBFS | Sample Peak: {peak_db:.2f} dBFS")

        win = int(0.1 * sr)
        rms_w = np.sqrt(np.mean(s[: (n_s // win) * win].reshape(-1, win, 2) ** 2, axis=(1, 2)))
        sil_db = 20.0 * np.log10(rms_w + 1e-12)
        st_i = None
        for idx_w, db in enumerate(sil_db):
            if db < -45.0:
                st_i = idx_w if st_i is None else st_i
            else:
                if st_i is not None and (idx_w - st_i) * 0.1 >= 0.5:
                    sils.append(f"{st_i * 0.1:.2f}s-{idx_w * 0.1:.2f}s")
                st_i = None
        if st_i is not None and (len(sil_db) - st_i) * 0.1 >= 0.5:
            sils.append(f"{st_i * 0.1:.2f}s-{len(sil_db) * 0.1:.2f}s")
        R.append("SILENCES (>=0.5s @ -45dBFS) " + (", ".join(sils[:10]) if sils else "none"))

    W, H = 180, 320
    fdir = os.path.join(out, "_qa_frames")
    shutil.rmtree(fdir, ignore_errors=True)
    os.makedirs(fdir, exist_ok=True)
    subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}", "-q:v", "3", os.path.join(fdir, "f_%05d.jpg")],
        check=True,
    )
    flist = sorted(glob.glob(os.path.join(fdir, "f_*.jpg")))
    F = np.stack([np.array(Image.open(p)) for p in flist])
    shutil.rmtree(fdir, ignore_errors=True)

    n = len(F)
    f32 = F.astype(np.float32) / 255.0
    luma = f32 @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    mx, mn = f32.max(-1), f32.min(-1)
    sat = np.where(mx > 0.06, (mx - mn) / np.maximum(mx, 1e-6), 0.0)
    L = luma.reshape(n, -1)
    stats = {
        "mean": L.mean(1),
        "std": L.std(1),
        "p2": np.percentile(L, 2, 1),
        "p98": np.percentile(L, 98, 1),
        "sat": sat.reshape(n, -1).mean(1),
    }
    diff = np.abs(np.diff(F.astype(np.int16), axis=0)).mean(axis=(1, 2, 3))
    med = np.array([np.median(diff[max(0, i - 8) : i + 9]) for i in range(len(diff))])
    pops = [i + 1 for i in range(len(diff)) if diff[i] > 3.5 * med[i] + 1.5 and (i + 1) not in planned]
    black = [i for i in range(n) if stats["mean"][i] < 0.04]
    white = [i for i in range(n) if stats["mean"][i] > 0.93 and i not in planned]
    frozen, run_start = [], None
    for i in range(len(diff)):
        if diff[i] < 0.02:
            run_start = i if run_start is None else run_start
        else:
            if run_start is not None and i - run_start >= 12:
                frozen.append((run_start, i))
            run_start = None
    if run_start is not None and len(diff) - run_start >= 12:
        frozen.append((run_start, len(diff)))

    R.append(f"FRAMES {n}; black {black[:20]}; unplanned white {white[:20]}; frozen spans >=12f {frozen[:20]}")
    R.append(f"POPS (unplanned frame-diff spikes): {pops[:30]}")
    R.append(
        f"MOTION mean diff {diff.mean():.2f}; frames with diff<0.3 (held): {int((diff < 0.3).sum())} ({(diff < 0.3).mean() * 100:.1f}%)"
    )

    R.append("\nPER SHOT  (luma mean / std / p2 / p98 / saturation mean, medians over the shot)")
    for s in shots or [{"id": 0, "a": 0, "b": n}]:
        a, b = s["a"], min(s["b"], n)
        if a >= b:
            continue
        R.append(
            f"  shot {s['id']:>2} f{a:>4}-{b - 1:<4}: "
            + " / ".join(f"{np.median(stats[k][a:b]):.3f}" for k in ("mean", "std", "p2", "p98", "sat"))
        )

    # Hero 16-shot contact sheet (4x4 grid showing midpoint frame of up to 16 shots)
    hero_frames = (
        [(s["id"], min(n - 1, (s["a"] + s["b"]) // 2)) for s in shots[:16]]
        if shots
        else [(i + 1, int(i * (n - 1) / 15)) for i in range(16)]
    )
    gw, gh = 270, 480
    rows = max(1, (len(hero_frames) + 3) // 4)
    grid = Image.new("RGB", (gw * 4, gh * rows), "black")
    gd = ImageDraw.Draw(grid)
    for idx, (sid, mid) in enumerate(hero_frames):
        cx, cy = (idx % 4) * gw, (idx // 4) * gh
        grid.paste(Image.fromarray(F[mid]).resize((gw, gh)), (cx, cy))
        gd.rectangle([cx, cy, cx + 105, cy + 20], fill="black")
        gd.text((cx + 4, cy + 4), f"S{sid} f{mid}", fill="yellow")
    grid.save(os.path.join(out, "hero_16_grid.jpg"), quality=90)

    # Full-timeline overview sheets (every 15 frames = 0.5 s, 20 frames per 5x4 sheet)
    cw, ch = 162, 288
    sampled = list(range(0, n, 15))
    for si in range(0, len(sampled), 20):
        chunk = sampled[si : si + 20]
        S = Image.new("RGB", (cw * 5, ch * 4), "black")
        d = ImageDraw.Draw(S)
        for j, fnum in enumerate(chunk):
            x, y = (j % 5) * cw, (j // 5) * ch
            S.paste(Image.fromarray(F[fnum]).resize((cw, ch)), (x, y))
            d.rectangle([x, y, x + 56, y + 16], fill="black")
            d.text((x + 3, y + 2), f"f{fnum}", fill="yellow")
        S.save(os.path.join(out, f"overview_{si // 20 + 1:02d}.jpg"), quality=86)

    ok = not black and not white and not frozen and not pops and not sils
    R.append(f"\nQA GATE: {'PASS' if ok else 'NEEDS REVIEW'}")

    with open(os.path.join(out, "report.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(R) + "\n")
    print("\n".join(R))


if __name__ == "__main__":
    main()
