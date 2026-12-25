"""Daftar artstyle VinCreation yang terpasang: nama | lokasi SKILL.md | ringkasan."""
import re, sys
from pathlib import Path

def baca(p):
    m = re.match(r"---\s*\n(.*?)\n---", p.read_text(encoding="utf-8"), re.S)
    kepala = m.group(1) if m else ""
    nama = re.search(r"^name:\s*(.+)$", kepala, re.M)
    isi = re.search(r"^description:\s*(?:[>|][-+]?\s*\n)?(.*?)(?=^\S|\Z)", kepala, re.M | re.S)
    return (nama.group(1).strip() if nama else p.parent.name), " ".join((isi.group(1) if isi else "").split())[:170]

sini, rumah, kerja = Path(__file__).resolve().parent, Path.home(), Path.cwd()
akar = [sini.parent.parent.parent] + [b / d / "skills" for b in (kerja, rumah) for d in (".claude", ".agents")]
calon = [sini.parent.parent / "SKILL.md", *sorted(sini.parent.glob("*/SKILL.md"))] if (sini.parent.parent / "templates").exists() else []
for a in akar:   # repo dulu, baru salinan lepas di sebelahnya
    calon += [a / "vincreation-skill" / "SKILL.md", *sorted((a / "vincreation-skill" / "skills").glob("*/SKILL.md")), *sorted(a.glob("vincreation-*/SKILL.md"))]
BUKAN_GAYA = {"styles", "vincreation-hook"}
sudah = set(); sys.stdout.reconfigure(encoding="utf-8")
for p in calon:
    if not p.is_file(): continue
    nama, ringkas = baca(p)
    if nama in BUKAN_GAYA or nama in sudah: continue
    sudah.add(nama); print(f"{nama} | {p.resolve()} | {ringkas}")
if not sudah: sys.exit("Belum ada gaya terpasang. Clone https://github.com/Vincent030306/vincreation-skill ke folder skills.")
