"""Satu gambar berisi awal/tengah/akhir tiap shot, untuk menilai komposisi, gerak, dan kesinambungan sekaligus.

Pakai (dari folder project Remotion):
  python contact_sheet.py out/preview.mp4 public/timeline.json out/sheet.png
Butuh Pillow. FFmpeg diambil dari paket Remotion, jadi tidak perlu dipasang terpisah.
"""
import json, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw

video, tl, out = sys.argv[1:4]; shots = json.loads(Path(tl).read_text(encoding="utf-8"))["shots"]
H, cols = 400, 4
with tempfile.TemporaryDirectory() as d:
    cells = []
    for s in shots:
        L = s["end"] - s["start"]; row = []
        for k in (0.04, 0.5, 0.94):
            f = Path(d) / f"{s['id']}_{k}.png"
            subprocess.run(f'npx --no-install remotion ffmpeg -loglevel error -y -ss {s["start"] + L * k:.3f} -i "{video}" -frames:v 1 "{f}"', shell=True, check=True)
            im = Image.open(f).convert("RGB"); row.append(im.resize((round(im.width * H / im.height), H)))
        c = Image.new("RGB", (sum(i.width for i in row), H + 20), "#111"); x = 0
        for i in row: c.paste(i, (x, 20)); x += i.width
        ImageDraw.Draw(c).text((6, 4), f"{s['id']}  {s['beat']}  {s['size']}  {s['move']}  {L:.2f}s", fill="#9f9"); cells.append(c)
    cols = min(cols, len(cells)) if len(cells) > 6 else 2
    w = cells[0].width + 8; rows = -(-len(cells) // cols); sheet = Image.new("RGB", (w * cols, (H + 28) * rows), "#111")
    for i, c in enumerate(cells): sheet.paste(c, ((i % cols) * w, (i // cols) * (H + 28)))
    sheet.save(out); print("OK", out, sheet.size)
