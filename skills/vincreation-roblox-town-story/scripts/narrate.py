"""story.json -> voice.mp3 + timeline.json (waktu tiap kata dan tiap shot).

Pakai: python narrate.py story.json --out public
Butuh: pip install edge-tts   (gratis, tanpa API key; teks narasi dikirim ke layanan TTS Microsoft)

Seluruh naskah dibacakan SEKALI supaya intonasinya nyambung, lalu tiap kata dipetakan balik ke shot asalnya.
Hasilnya: potongan gambar jatuh tepat di awal klausa, bukan ditebak.
"""
import argparse, asyncio, json, re, sys
from pathlib import Path

LEAD = 0.06  # gambar berganti sedikit sebelum kata pertama terdengar
norm = lambda s: re.sub(r"[^\w]", "", s, flags=re.UNICODE).lower()


async def speak(text, voice, rate, pitch, mp3):
    import edge_tts
    for n in range(4):  # layanan ini kadang menolak sesaat; coba lagi dengan jeda
        words, audio = [], bytearray()
        try:
            async for c in edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary").stream():
                if c["type"] == "audio":
                    audio += c["data"]
                elif c["type"] == "WordBoundary":
                    words.append((c["text"], c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7))
            if audio and words: break
        except Exception as e:
            print(f"TTS gagal ({type(e).__name__}), percobaan {n + 1} dari 4"); await asyncio.sleep(2 * (n + 1))
    if not audio or not words:
        sys.exit("TTS tidak mengembalikan audio. Cek nama suara dan koneksi internet.")
    mp3.write_bytes(bytes(audio))
    return words


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("story"); ap.add_argument("--out", default="public"); ap.add_argument("--tail", type=float, default=0.6)
    a = ap.parse_args()
    story = json.loads(Path(a.story).read_text(encoding="utf-8"))
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    shots = story["shots"]; fps = story.get("fps", 30)

    text, spans = "", []
    for s in shots:
        if text: text += " "
        spans.append((len(text), len(text) + len(s["vo"]))); text += s["vo"]
    raw = asyncio.run(speak(text, story["voice"], story.get("rate", "+10%"), story.get("pitch", "+0Hz"), out / "voice.mp3"))

    # Cocokkan token TTS ke posisi huruf di naskah.
    tokens = [(m.start(), m.end(), m.group()) for m in re.finditer(r"\S+", text)]
    hot = [{norm(h) for h in s.get("hot", [])} for s in shots]
    words, ti, buf, start = [], 0, "", None
    for w, b, e in raw:
        if ti >= len(tokens): break
        start = b if start is None else start
        buf += norm(w); want = norm(tokens[ti][2])
        while ti < len(tokens) and not want:            # token yang isinya tanda baca saja
            ti += 1; want = norm(tokens[ti][2]) if ti < len(tokens) else ""
        if len(buf) >= len(want):
            pos, _, tok = tokens[ti]; idx = next(i for i, (x, y) in enumerate(spans) if x <= pos < y)
            words.append({"text": tok.strip(".,!?;:\"“”…"), "start": round(start, 3), "end": round(e, 3), "shot": idx, "hot": norm(tok) in hot[idx]})
            over = len(buf) - len(want); ti += 1; buf, start = "", None
            while over > 0 and ti < len(tokens):         # satu token TTS mencakup beberapa kata
                n = len(norm(tokens[ti][2])); pos, _, tok = tokens[ti]; idx = next(i for i, (x, y) in enumerate(spans) if x <= pos < y)
                if n > over: break
                words.append({"text": tok.strip(".,!?;:\"“”…"), "start": round(e - 0.02, 3), "end": round(e, 3), "shot": idx, "hot": norm(tok) in hot[idx]}); over -= n; ti += 1
    if len(words) < len([t for t in tokens if norm(t[2])]):
        print(f"PERINGATAN: {len(words)} dari {len(tokens)} kata terpetakan. Cek angka/simbol di naskah; tulis angka dengan huruf.")

    total = words[-1]["end"] + a.tail; tl = []
    for i, s in enumerate(shots):
        ws = [w for w in words if w["shot"] == i]
        if not ws: sys.exit(f"Shot {s['id']} tidak punya kata. Isi 'vo' atau gabungkan dengan shot lain.")
        tl.append({**s, "start": 0.0 if i == 0 else round(max(0, ws[0]["start"] - LEAD), 3)})
    for i, s in enumerate(tl):
        s["end"] = round(tl[i + 1]["start"] if i + 1 < len(tl) else total, 3)
        s["from"] = round(s["start"] * fps); s["frames"] = max(1, round(s["end"] * fps) - s["from"])
    res = {"fps": fps, "duration": round(total, 3), "frames": round(total * fps), "wpm": round(len(words) / words[-1]["end"] * 60), "words": words, "shots": tl}
    (out / "timeline.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"OK {res['duration']} dtk, {len(words)} kata, {res['wpm']} kata/menit, {len(tl)} shot")
    for s in tl: print(f"  {s['id']:<6}{s['start']:>6.2f}-{s['end']:<6.2f} ({s['end'] - s['start']:.2f} dtk)  {s['vo'][:60]}")


if __name__ == "__main__":
    main()
