# Produksi

## 1. Yang dibutuhkan

| Alat | Untuk | Catatan |
|---|---|---|
| Blender 5.x | Render | Dites di 5.3. **Cek `C:\Program Files\Blender Foundation` dulu**; biasanya tidak ada di PATH |
| Roblox Studio | Mesh karakter | Cukup terpasang |
| Python + `pillow numpy edge-tts` | Baju, narasi, SFX | |
| Remotion 4 | Perakitan | `remotion @remotion/cli @remotion/google-fonts`, satu versi |

Kalau Blender atau Studio belum ada, minta izin sebelum memasang.

## 2. Perintah

```bash
B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
python paint.py cast.json tex                                            # sekali, dan tiap cast.json berubah
"$B" -b --factory-startup -P shots.py -- semua 45 12 9                   # cek: 3 frame per shot
python lembar.py out/L.png s01,s02,s03                                   # lalu LIHAT gambarnya
"$B" -b --factory-startup -P shots.py -- semua 100 24                    # render penuh ke out/frames
python deret.py out/D.png 0 135 5                                        # deret gerak: frame awal, akhir, langkah
"$B" -b --factory-startup -P shots.py -- s06 100 24                      # ulang satu shot saja
"$B" -b --factory-startup -P shots.py -- semua 100 24 1 lanjut           # sambung render yang terputus: frame yang sudah ada dilewati
```

Argumen: shot, persen ukuran, sampel, langkah (selain 1 berarti mode cek), `lanjut`. Sebelum menyambung, hapus frame terakhir karena bisa saja belum utuh, dan hapus frame shot yang kodenya berubah.

Patokan di laptop dengan grafis bawaan prosesor: cek 12 shot kira-kira 2–3 menit; render penuh sekitar 4–5 detik per frame, jadi 16 detik video ≈ 40 menit dan 1 menit video ≈ 2,5 jam. Beri tahu pengguna sebelum mulai, dan jalankan di latar belakang.

## 3. Perakitan

Salin frame ke `public/frames`, `voice.mp3` dan `timeline.json` ke `public`, `sfx.example.json` menjadi `public/sfx.json`. `Final.tsx` memasang caption, vinyet, kilat, musik per bagian, dan bunyi per frame.

`sfx.json`: `f` nomor frame, `s` nama file, `v` volume, `r` kecepatan (0,7 lebih berat, 1,4 lebih ringan). Kunci bunyi ke **frame kontak**, bukan ke potongan shot.

## 4. Audio

- Narasi `edge-tts`: gratis, butuh internet, **teks dikirim ke Microsoft**. Indonesia `id-ID-ArdiNeural`, `id-ID-GadisNeural`, rate +25…+35%.
- Narasi 1,0; benturan 0,6–1,0; bunyi kecil 0,25–0,5; musik 0,15–0,25; ambience 0,14.
- Matikan musik sekitar 0,2–0,5 dtk sebelum benturan besar, sisakan ambience. Masukkan lagi di puncak emosi.
- `make_sfx.py` cukup untuk draf dan bebas lisensi. Rekaman berlisensi terdengar lebih kaya.

## 5. Masalah umum

| Gejala | Sebab | Perbaikan |
|---|---|---|
| Langit hitam, bulan mati | Kabut di World | Kotak kabut terbatas |
| `Shadow buffer full` | Terlalu banyak lampu berbayang | `kualitas()` mematikan bayangan lampu latar; tambah daftarnya |
| Benda bercahaya jadi putih | Lampu terlalu dekat atau cahaya di depan | Warna dasar gelap, emisi 1–1,5, cahaya di belakang |
| Kotak samar di sekitar asap | Alfa sprite tidak nol di pinggir | `_sprite()` memberi pudar tepi; hapus `tex/asap.png` setelah mengubahnya |
| Asap atau cahaya terpotong lurus di jalan | Kartu menembus tanah | Atribut `lunak` memudarkannya |
| Badan menutup layar | Kamera kedekatan | Rumus lebar di `kamera.md` |
| Benda kunci tertutup tangan | Lengan sisi kamera terangkat | Tukar tangan |
| Bercak gelap di lengan | Siku ditekuk lebih dari 95° | Kecilkan sudut siku, naikkan lengan atas |
| Caption menutupi wajah | Benda kunci ada di 70% tinggi | `caption: [[frame, tinggi]]` di `sfx.json` |
| Muka bergeser sesaat | Kunci muka tidak konstan | `constant_faces()` |
| Kulit menembus rambut | Tempurung lebih kecil dari kepala | Pakai mesh kepala × 1,13 |
| Ayunan lari lemah | `pegas` rendah | 2,4–2,8 |
| Bangun kota sangat lama | Ribuan objek | Sekali saja, lewat `kota.blend`. Hapus file itu kalau `bangun()` diubah |

## 6. Menyerahkan

Serahkan MP4, `story.json`, dan lembar kontak. Sebut durasi, jumlah shot, serta yang belum dicek. Jangan mengunggah ke mana pun tanpa diminta.
