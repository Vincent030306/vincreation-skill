"""Periksa story.json (sebelum TTS) atau timeline.json (sesudah TTS) terhadap pola video viral genre ini.

Pakai: python check_story.py story.json      atau      python check_story.py public/timeline.json
Keluar dengan kode 1 kalau ada GAGAL. PERIKSA berarti boleh dilanggar asal sengaja.
"""
import json, re, sys
from collections import Counter
from pathlib import Path

SIZES = {"EWS", "WS", "MS", "CU", "ECU", "INSERT", "POV"}
BEATS = ["hook", "rule", "proof", "hero", "escalation", "turn", "payoff", "loop"]
d = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")); shots = d["shots"]; timed = "start" in shots[0]
bad, warn = [], []
n = lambda s: len(re.findall(r"\w+(?:[-']\w+)*", s))

first = shots[0]["vo"].lower()
if not re.search(r"\b(kota|dunia|desa|sekolah|town|world|city|village|school)\b", first): bad.append("Hook: kalimat pertama harus menyebut dunianya ('Di kota ini ...' / 'In this town ...').")
if first.startswith(("halo", "hai", "hey", "hi ", "hello", "welcome")): bad.append("Hook: jangan dibuka dengan sapaan.")
if shots[0].get("size") not in ("WS", "EWS", "MS"): warn.append("Shot 1 sebaiknya WS/EWS/MS supaya keanehan dunianya langsung terlihat.")

for i, s in enumerate(shots):
    t = f"{s.get('id', i)}"
    for k in ("beat", "size", "move", "mood", "action"):
        if not s.get(k): bad.append(f"{t}: '{k}' kosong.")
    if s.get("size") and s["size"] not in SIZES: bad.append(f"{t}: size '{s['size']}' tidak dikenal ({', '.join(sorted(SIZES))}).")
    if s.get("beat") and s["beat"] not in BEATS: bad.append(f"{t}: beat '{s['beat']}' tidak dikenal ({', '.join(BEATS)}).")
    if n(s["vo"]) > 14: warn.append(f"{t}: {n(s['vo'])} kata dalam satu shot; pecah jadi dua gambar.")
    if len(s.get("vfx", [])) > 2: warn.append(f"{t}: {len(s['vfx'])} VFX sekaligus; pilih satu yang utama.")
    if i and s.get("size") == shots[i - 1].get("size") and s.get("move") == shots[i - 1].get("move"): warn.append(f"{t}: ukuran dan gerak kamera sama persis dengan shot sebelumnya; potongannya akan terasa seperti lompatan.")

beats = [s.get("beat") for s in shots]
for b in ("hook", "hero", "escalation", "payoff"):
    if b not in beats: (bad if b in ("hook", "payoff") else warn).append(f"Beat '{b}' tidak ada.")
order = [BEATS.index(b) for b in beats if b in BEATS]
if order != sorted(order): warn.append("Urutan beat maju-mundur. Boleh, asal disengaja.")
cu = sum(s.get("size") in ("CU", "ECU") for s in shots) / len(shots)
if len(shots) >= 8 and not 0.15 <= cu <= 0.55: warn.append(f"Close-up {cu:.0%} dari shot; kisaran sehat 15-55%.")

if timed:
    L = [s["end"] - s["start"] for s in shots]; mid = sorted(L)[len(L) // 2]
    fe = next((s["end"] for s in shots if s["beat"] == "hook"), 0)
    if shots[0]["end"] > 3.4: warn.append(f"Shot pertama {shots[0]['end']:.1f} dtk; usahakan ada gambar baru sebelum 3 dtk.")
    if mid > 2.8: warn.append(f"Median shot {mid:.1f} dtk; video rujukan 0.8-2.8 dtk.")
    for s, l in zip(shots, L):
        if l > 5: bad.append(f"{s['id']}: {l:.1f} dtk tanpa potongan. Pecah.")
        elif l < 0.45: warn.append(f"{s['id']}: {l:.2f} dtk, terlalu singkat untuk dibaca.")
    if not 145 <= d["wpm"] <= 250: warn.append(f"Tempo {d['wpm']} kata/menit; rujukan 155-247. Atur 'rate'.")
    print(f"{len(shots)} shot, median {mid:.2f} dtk, rata-rata {sum(L) / len(L):.2f} dtk, {d['wpm']} kata/menit, total {d['duration']:.1f} dtk")
print("Beat:", dict(Counter(beats)), "| Ukuran:", dict(Counter(s.get("size") for s in shots)))
for b in bad: print("GAGAL  ", b)
for w in warn: print("PERIKSA", w)
print("LOLOS" if not bad else f"{len(bad)} GAGAL"); sys.exit(bool(bad))
