# Kamera

```python
K.main([(0,   (x,y,z), (tx,ty,tz), 46, -4),          # waktu, posisi, tatap, fov, miring
        (.52, (x,y,z), (tx,ty,tz), 41,  3, 'out'),   # easing menuju kunci ini
        (.95, (x,y,z), (tx,ty,tz), 40,  1)],
       1, n, tangan=1.2, guncang=[(.46, .42)], fokus=lambda t: titik, f=1.4)
```

Tokoh menghadap −y pada `yaw` 0. `yaw` 90 menghadap +x, 180 menghadap +y (membelakangi kamera yang ada di −y).

## 1. Framing 9:16

**Lebar terlihat = 2 × jarak × tan(fov/2) × 0,5625.** Tokoh R6 lebarnya 4 unit dengan lengan, tinggi 5,1.

| Isi | Lebar | Contoh (fov 46) |
|---|---|---|
| Wajah + bahu | 2,2–2,8 | jarak 5–6 |
| Satu tokoh, pinggang ke atas | 3–3,5 | jarak 6,5–7,5 |
| Badan penuh | 4–5 | jarak 9–10 |
| Dua tokoh + benda | 5,5–7 | jarak 12–14 |
| Kota | 20+ | crane z 10+, fov 55 |

- Titik tatap y wajah: 4,4. Wajah di 25–40% dari atas, caption di 70%.
- Kesalahan paling sering adalah terlalu dekat. Kalau ragu, mundur 30%.
- Cek posisi kamera di awal dan akhir terhadap tiang lampu (x ±4,95), pohon, dan rumah (|x| > 9).

## 2. Kamera yang bercerita

Tiap shot punya **sebelum → kejadian → sesudah**, dan kamera bereaksi terhadap kejadian itu, sedikit terlambat.

| Teknik | Cara | Contoh di `shots.py` |
|---|---|---|
| Ikut jatuh | Mulai menatap langit, tatapan turun lebih cepat daripada kamera | s01 |
| Crane naik | z 2 → 12, tatapan tetap ke jalan, miring 5° → 0° | s02 |
| Hentak masuk | fov turun 5–8° + maju dalam 0,1 dtk tepat saat kontak | s03 |
| Mundur kalah cepat | Kamera mundur, tokoh nyaris menyusul, rendah, `tangan=2.2` | s05 |
| Melingkar saat melambat | Kamera terus bergerak normal ketika tokoh slow motion | s06 |
| Sapuan depan | Orang buram lewat dekat lensa sebagai pembuka | s07 |
| Mundur kesepian | Lambat, naik, fov melebar | s08 |
| Menengadah bersama tokoh | Tatapan naik 0,2 dtk setelah kepala tokoh | s09 |
| Terlempar | Mundur 2 unit + fov +8° dalam 3 frame, lalu pelan maju | s10 |
| Pindah fokus | Titik fokus dari bahu ke benda dalam 0,3 dtk | s11 |

- `tangan` 0,7 tenang, 1,2 normal, 2+ panik.
- `guncang` 0,1 getar jauh, 0,4 hentakan, 1,5 ledakan dekat. Meluruh sendiri.
- Miring 3–7° hampir selalu ada dan **berubah** selama shot. Miring yang tetap terasa seperti kesalahan.
- Bagian terbesar gerak terjadi dalam 0,1–0,4 dtk di sekitar kejadian. Sisanya melayang pelan.

## 3. Menyambung

- Beda ukuran dua tingkat atau beda sudut ≥30°.
- Titik perhatian di akhir shot dekat dengan titik perhatian di awal shot berikutnya.
- Potong 2–4 frame sebelum gerakan selesai.
- Satu kalimat narasi = 1–3 shot. Median 1,2–1,6 dtk.
