"""
Portable word-synced kinetic subtitle generator for VinCreation Skill (Indonesian & English).
Accepts either phrase-level or word-level words.json + voice.wav, snaps internal word boundaries
to acoustic energy dips, balances compact single-line pills (no 1-word orphans), and exports
SUB_CUES + VOICE_ENV_10HZ TypeScript data.

Usage:
  python scripts/build_subtitles.py <words.json> <voice.wav> <out_subtitles_data.ts> [--lang id|en] [--emph w1,w2,...]
"""
import argparse
import json
import os
import re
import wave
import numpy as np


def estimate_syllables(word: str, lang: str) -> float:
    clean = word.strip(".,!?;:\"'()[]").lower()
    if not clean:
        return 1.0
    # Numbers take longer when spoken aloud in both Indonesian and English
    digits = re.sub(r"[^0-9]", "", clean)
    if digits and len(digits) >= len(clean) - 2:
        if len(digits) == 4 and (digits.startswith("19") or digits.startswith("20")):
            return 10.0 if lang == "id" else 4.5
        return max(3.0, float(len(digits) * (2.0 if lang == "id" else 1.4)))

    if lang == "id":
        v = len(re.findall(r"[aiueo]+", clean))
    else:
        stripped = re.sub(r"(?:es|ed|e)$", "", clean) if len(clean) > 3 else clean
        v = len(re.findall(r"[aeiouy]+", stripped))

    w = max(1.0, float(v))
    if word.endswith((",", "!", "?", ".")):
        w += 0.45
    return w


def read_wav_mono(wav_path: str):
    with wave.open(wav_path, "rb") as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        n = wf.getnframes()
        raw = wf.readframes(n)
    if sw == 2:
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    elif sw == 3:
        b = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 3)
        s = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16))
        s = np.where(s >= 0x800000, s - 0x1000000, s)
        data = s.astype(np.float32) / 8388608.0
    else:
        data = np.frombuffer(raw, dtype=np.int32).astype(np.float32) / 2147483648.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    return sr, data


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("words_json", help="Path to words.json ([{w, s, e}, ...])")
    ap.add_argument("voice_wav", help="Path to voice.wav (PCM WAV)")
    ap.add_argument("out_ts", help="Output TypeScript path (subtitles_data.ts)")
    ap.add_argument("--lang", choices=["id", "en"], default="id")
    ap.add_argument("--emph", default="", help="Comma-separated emphasis words (lowercase)")
    ap.add_argument("--max-chars", type=int, default=26, help="Target max characters per single-line cue")
    args = ap.parse_args()

    emph_set = {w.strip().lower() for w in args.emph.split(",") if w.strip()}

    with open(args.words_json, "r", encoding="utf-8") as f:
        entries = json.load(f)

    sr, audio = read_wav_mono(args.voice_wav)
    total_dur = len(audio) / float(sr)

    hop100 = max(1, sr // 100)
    n100 = len(audio) // hop100
    env100 = np.sqrt(np.mean(audio[: n100 * hop100].reshape(n100, hop100) ** 2, axis=1))
    env100 = env100 / (np.percentile(env100, 98) + 1e-6)

    hop10 = max(1, sr // 10)
    n10 = len(audio) // hop10
    env10 = np.sqrt(np.mean(audio[: n10 * hop10].reshape(n10, hop10) ** 2, axis=1))
    env10 = np.clip(env10 / (np.percentile(env10, 96) + 1e-6), 0.0, 1.0)

    def snap_valley(t: float, lo: float, hi: float) -> float:
        i0 = max(0, int((t - 0.12) * 100))
        i1 = min(len(env100) - 1, int((t + 0.12) * 100))
        if i1 <= i0:
            return t
        sub = env100[i0 : i1 + 1]
        cand = (i0 + int(np.argmin(sub))) / 100.0
        if lo + 0.08 < cand < hi - 0.08 and sub.min() < 0.35:
            return cand
        return t

    # Detect whether input is already word-level or phrase-level
    is_word_level = len(entries) > 0 and all(len(e["w"].strip().split()) <= 1 for e in entries)

    # Normalize into phrase chunks of word tokens
    phrase_token_lists = []
    if is_word_level:
        cur = []
        for e in entries:
            tok = e["w"].strip()
            if not tok:
                continue
            wt = {
                "text": tok,
                "start": float(e["s"]),
                "end": float(e["e"]),
                "emph": tok.lower() in emph_set or tok.strip(".,!?;:\"'").lower() in emph_set or tok.endswith("!"),
            }
            if cur and (wt["start"] - cur[-1]["end"] > 0.35 or cur[-1]["text"].endswith((".", "!", "?"))):
                phrase_token_lists.append(cur)
                cur = [wt]
            else:
                cur.append(wt)
        if cur:
            phrase_token_lists.append(cur)
    else:
        for ph in entries:
            text = ph["w"].strip()
            if not text:
                continue
            ps, pe = float(ph["s"]), float(ph["e"])
            tokens = text.split()
            weights = [estimate_syllables(tok, args.lang) for tok in tokens]
            total_w = sum(weights)
            wtokens = []
            acc = 0.0
            for tok, w in zip(tokens, weights):
                ws = ps + (pe - ps) * (acc / total_w)
                acc += w
                we = ps + (pe - ps) * (acc / total_w)
                clean_l = tok.strip(".,!?;:\"'").lower()
                wtokens.append(
                    {
                        "text": tok,
                        "start": ws,
                        "end": we,
                        "emph": tok.lower() in emph_set or clean_l in emph_set or tok.endswith("!"),
                    }
                )
            for i in range(len(wtokens) - 1):
                mid = snap_valley(wtokens[i]["end"], wtokens[i]["start"], wtokens[i + 1]["end"])
                wtokens[i]["end"] = mid
                wtokens[i + 1]["start"] = mid
            phrase_token_lists.append(wtokens)

    cues = []
    for wtokens in phrase_token_lists:
        full_len = sum(len(x["text"]) for x in wtokens) + max(0, len(wtokens) - 1)
        n_groups = max(1, int(np.ceil(full_len / float(args.max_chars))))
        if n_groups == 1:
            groups = [wtokens]
        else:
            groups = []
            target = full_len / n_groups
            cur, cur_len = [], 0
            for idx_w, wt in enumerate(wtokens):
                tlen = len(wt["text"])
                rem_words = len(wtokens) - idx_w
                rem_groups = n_groups - len(groups)
                add_len = cur_len + (1 if cur else 0) + tlen
                if (
                    cur
                    and rem_groups > 1
                    and rem_words >= rem_groups
                    and (
                        add_len > args.max_chars + 3
                        or (cur_len >= target * 0.78 and abs(add_len - target) > abs(cur_len - target))
                    )
                ):
                    groups.append(cur)
                    cur = [wt]
                    cur_len = tlen
                else:
                    cur.append(wt)
                    cur_len = add_len
            if cur:
                groups.append(cur)

        for g in groups:
            cues.append(
                {
                    "start": round(g[0]["start"], 3),
                    "end": round(g[-1]["end"], 3),
                    "words": [
                        {
                            "text": x["text"],
                            "start": round(x["start"], 3),
                            "end": round(x["end"], 3),
                            **({"emph": True} if x["emph"] else {}),
                        }
                        for x in g
                    ],
                }
            )

    # Gentle visual hold without overlapping next cue
    for i in range(len(cues)):
        nxt = cues[i + 1]["start"] - 0.04 if i + 1 < len(cues) else max(0.0, total_dur - 0.05)
        cues[i]["end"] = round(min(nxt, cues[i]["end"] + 0.14), 3)

    os.makedirs(os.path.dirname(os.path.abspath(args.out_ts)), exist_ok=True)
    with open(args.out_ts, "w", encoding="utf-8") as out:
        out.write("// Auto-generated word-synced kinetic subtitle cues & 10Hz voice energy envelope\n")
        out.write("export type SubWord = { text: string; start: number; end: number; emph?: boolean };\n")
        out.write("export type SubCue = { start: number; end: number; words: SubWord[] };\n\n")
        out.write("export const SUB_CUES: SubCue[] = " + json.dumps(cues, ensure_ascii=False, indent=2) + ";\n\n")
        out.write("export const VOICE_ENV_10HZ: number[] = [" + ",".join(f"{v:.2f}" for v in env10) + "];\n")

    print(f"Generated {len(cues)} compact subtitle cues + {len(env10)} voice envelope samples -> {args.out_ts}")


if __name__ == "__main__":
    main()
