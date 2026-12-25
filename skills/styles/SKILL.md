---
name: styles
description: Pilih artstyle VinCreation lalu langsung pakai. Gunakan saat pengguna mengetik /styles, minta daftar gaya atau artstyle video VinCreation, atau menyebut gaya tanpa nama skill yang jelas, misalnya "pakai gaya roblox", "gaya stickman", "gaya kartun", "gaya horor PS1".
argument-hint: "[gaya] [ide video]"
---

# VinCreation Styles

Pintu masuk ke semua artstyle VinCreation. Tugasnya hanya menemukan gaya, memastikan pilihan pengguna, lalu menyerahkan kerja ke skill gaya itu.

## 1. Cari gaya yang terpasang

```bash
python "<folder skill ini>/styles.py"
```

Keluarannya satu baris per gaya: nama, lokasi `SKILL.md`, ringkasan. Daftar ini dibaca dari disk, jadi gaya baru otomatis muncul. Kalau Python tidak ada, cari sendiri `SKILL.md` di akar `vincreation-skill`, di `vincreation-skill/skills/*/`, dan di folder `vincreation-*` di sebelahnya.

## 2. Cocokkan pilihan

| Pengguna menyebut | Gaya |
|---|---|
| kartun, cartoon, stickman, slapstick, sejarah, sains | `vincreation-skill` |
| roblox cerita, "in this town", "di kota ini", roblox asli, Blender | `vincreation-roblox-town-story` |
| roblox anime, solo leveling, fight, dark fantasy | `vincreation-roblox-anime` |
| horor, PS1, VHS, analog horror | `vincreation-ps1-vhs-horror` |

- **Tanpa pilihan** (`/styles` saja): tampilkan daftar bernomor berisi nama pendek, tampilan, dan cocok untuk apa, lalu tanya mau yang mana. Hanya tampilkan gaya yang benar-benar terpasang.
- **Pilihan jelas**, berupa nama atau nomor dari daftar: langsung ke langkah 3 tanpa bertanya lagi.
- **Cuma "roblox"**: ada dua gaya Roblox. Kalau idenya sudah menunjukkan salah satunya, pakai itu dan sebutkan. Kalau belum, tanya.

## 3. Jalankan gaya itu

Baca `SKILL.md` gaya terpilih sampai habis, lalu ikuti alurnya. Semua path relatif di dalamnya dihitung dari folder `SKILL.md` tersebut, bukan dari folder skill ini. Ide yang ditulis pengguna setelah nama gaya adalah bahan untuk gaya itu. Kalau belum ada ide, tanyakan topiknya atau tawarkan ide sesuai skill tersebut.

Kalau pengguna belum punya hook atau naskahnya terasa datar, baca dulu `../vincreation-hook/SKILL.md` untuk mencari atau membuat hook, lalu lanjut ke gaya pilihan.

Pakai satu gaya per video. Aturan antar gaya saling bertentangan, misalnya mesin render dan posisi subtitle, jadi jangan dicampur kecuali diminta.
