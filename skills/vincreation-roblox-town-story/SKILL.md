---
name: vincreation-roblox-town-story
description: Bikin video cerita pendek 3D bergaya Roblox seperti tren "In This Town" / "Di Kota Ini" / "In This World" untuk TikTok, Reels, dan Shorts, dari ide sampai MP4 9:16. Mencakup hook, naskah, karakter R6 asli, mood cahaya, sudut dan gerak kamera, animasi, sparks, glow, VFX benturan, caption kata per kata, narasi, SFX, dan render dengan karakter Roblox asli di Blender lalu dirakit di Remotion. Pakai skill ini setiap kali pengguna menyebut video Roblox, cerita Roblox, animasi Roblox, "in this town", "di kota ini", "huss huss", gaya Goopie / Jexario, video AI viral bergaya kotak-kotak, atau minta ide, naskah, storyboard, atau perbaikan untuk video semacam itu, walaupun tidak menyebut kata "skill".
---

# VinCreation Roblox Town Story

Skill ini memproduksi cerita 3D vertikal bergaya Roblox. Polanya diambil dari pembedahan 9 video asli (lihat `references/analisis-viral.md`), dan kodenya sudah dites render.

**Prinsip utama:** yang dijual adalah *satu aturan dunia yang aneh dan akibatnya*. Grafis bagus menaikkan nilai, tapi video paling besar di sampel (118 juta view) render-nya paling sederhana. Kalau waktu terbatas, habiskan dulu untuk premis, 3 detik pertama, dan akhir cerita.

## Standar mutu yang harus dijaga

- **Karakter harus Roblox asli.** Mesh R6 dibaca dari Roblox Studio di komputer pengguna. Jangan membuat karakter "mirip Roblox" dari bentuk dasar; hasilnya selalu terlihat palsu.
- **Jangan kaku.** Gerak harus punya antisipasi, badan memimpin, tangan dan kepala menyusul lewat pegas, kaki mengunci tanah. Jangan animasi sinus polos.
- **Kamera harus ikut bercerita.** Tiap shot punya awal, perubahan, dan akhir. Jangan sekadar maju pelan.
- **Efek berlapis dan menerangi dunia.** Jangan titik atau sprite tempelan.
- Acuan mutu visual ada di `references/analisis-viral.md` (A1, A3, A4). A2 dipakai untuk hook dan animasinya.
- Cerita, tokoh, nama kota, catchphrase, dan suara harus orisinal. Lihat bagian "Batas aman".

## Alur kerja

Kerjakan berurutan. Tiap tahap punya hasil yang bisa dicek, supaya kesalahan ketahuan sebelum render mahal.

1. **Premis.** Tawarkan 3 premis, masing-masing satu kalimat, lalu rekomendasikan satu. Lewati kalau pengguna sudah punya ide. → `references/cerita-dan-hook.md`
2. **`story.json`.** Tulis shot demi shot: narasi, ukuran shot, gerak kamera, mood, aksi, VFX, SFX. Contoh lengkap: `assets/story.example.json`.
3. **Cek naskah:** `python scripts/check_story.py story.json`. Perbaiki semua `GAGAL`; `PERIKSA` boleh dilanggar kalau sengaja.
4. **Narasi dan waktu:** `python scripts/narrate.py story.json --out public`, lalu cek lagi `public/timeline.json`. Potongan gambar mengikuti waktu kata, jadi langkah ini mendahului animasi.
5. **Suara:** `python scripts/make_sfx.py public/sfx --music <detik>`.
6. **Adegan di Blender.** Salin `assets/blender/` ke folder kerja, isi `cast.json`, jalankan `paint.py`, lalu tulis satu fungsi per shot dengan pola `shots.py`. Pecah tiap kalimat narasi jadi 1–3 shot. → `references/artstyle.md`, `kamera.md`, `animasi-vfx.md`
7. **Cek 3 frame per shot** (`-- semua 45 12 9`), susun dengan `lembar.py`, **lihat gambarnya**, perbaiki framing, ulangi. Biasanya perlu 2–4 putaran. Ini tahap yang paling menentukan mutu; jangan dilewati.
8. **Render penuh**, rakit di Remotion dengan `assets/remotion/`, lalu tonton urutan geraknya lewat deret frame, bukan cuma frame tunggal.
9. Cek daftar mutu di bawah, serahkan MP4.

Kalau pengguna cuma minta ide, naskah, atau storyboard, berhenti di tahap itu. Jangan melebar ke produksi tanpa diminta.

Pemasangan, perintah render, dan pemecahan masalah: `references/produksi.md`.

## Angka acuan

Kisaran dari video rujukan. Pakai sebagai titik awal, bukan hukum.

| Hal | Acuan | Alasan |
|---|---|---|
| Durasi | 60–140 dtk; pemula 45–75 dtk | Sampel 73–180 dtk. Lebih pendek lebih gampang dijaga ritmenya |
| Tempo narasi | 170–210 kata/menit (sampel 155–247) | Penonton tidak sempat pergi, tapi masih bisa ikut |
| Median panjang shot | 1,2–2,0 dtk (sampel 0,8–2,8) | Gambar baru tiap klausa |
| Shot terpanjang | 4,5 dtk, hanya untuk momen emosi | Lebih dari itu perlu kejadian baru di dalam shot |
| Gambar kedua muncul | sebelum detik ke-3 | Shot pertama saja tidak cukup menahan |
| Kata per shot | 4–12 | Satu gagasan = satu gambar |
| Format | 1080×1920, 30 fps | Layar penuh di HP |
| Posisi caption | 62–72% dari atas, tengah | Bebas dari wajah dan tombol aplikasi |

## Struktur cerita

| Beat | Porsi | Isi | Gambar |
|---|---|---|---|
| `hook` | 0–3 dtk | "Di kota ini, [aturan aneh]." | Aturannya **sedang terjadi**, bukan dijelaskan |
| `rule` | s.d. 10% | Cara kerja aturan, taruhannya | Contoh paling jelas |
| `proof` | s.d. 30% | 3 contoh cepat, makin konyol atau makin seram | Tokoh dan lokasi beda tiap contoh |
| `hero` | s.d. 40% | "Kecuali aku." Keinginan + kekurangan tokoh | Close-up pertama |
| `escalation` | s.d. 70% | Hal kecil jadi besar, keputusan nekat | Gerak kamera makin cepat |
| `turn` | s.d. 85% | Yang dipercaya ternyata salah | Jeda, lalu benturan |
| `payoff` | akhir | Jawaban yang sudah **ditanam sejak awal** | Close-up wajah |
| `loop` | 2 dtk terakhir | Kembali ke aturan, atau pertanyaan baru | Mirip frame pertama |

Trik paling kuat di sampel: **jawaban ditaruh di frame pertama** tanpa disebut, lalu di akhir penonton diberi tahu. Orang memutar ulang untuk membuktikan.

## Aturan genre

1. Kalimat pertama = dunia + aturan. Tanpa sapaan, tanpa logo, tanpa judul.
2. Narator orang pertama, kala kini, kalimat pendek, nada datar walau isinya absurd. Kontras itu yang lucu.
3. Setiap kata benda penting punya gambarnya sendiri. Sebut sendok, tampilkan sendok.
4. Aturan dunia punya akibat yang **terlihat**: warna, ukuran, cahaya, atau posisi. Kalau cuma bisa diceritakan, ganti premisnya.
5. Humor lewat detail spesifik: angka, nama, dan jabatan yang tidak perlu (berapa tahun, berapa kilo, siapa nama kodoknya).
6. Aturan tiga: contoh ketiga membelokkan pola.
7. Satu warna = satu arti sepanjang video. Jangan pakai warna kunci itu untuk hal lain.
8. Tokoh pendukung tetap dan gampang dikenali siluetnya: nenek, wali kota, sahabat, hewan peliharaan.
9. Lucu dan seram punya struktur yang sama, bedanya di mood, tempo potong, dan ruang gelap.
10. Ajakan follow paling banyak satu, pendek, di tengah cerita, dan boleh tidak ada.

## Artstyle ringkas

Detail: `references/artstyle.md`.

- **Badan:** mesh asli `torso`, `leftarm`, `rightarm`, `leftleg`, `rightleg`, `head` dari Roblox Studio. Siku, lutut, dan pinggang bisa menekuk karena baloknya dipotong melintang lalu diberi bobot halus.
- **Baju** dicat di permukaan balok seperti Shirt/Pants Roblox: kerah, saku, tali hoodie, lipatan, sol sepatu. Jangan bikin baju sebagai geometri.
- **Muka** gaya decal klasik: mata oval hitam dengan kilau, mulut garis tebal. 16 ekspresi, ganti seketika.
- **Rambut** gumpalan helai 3D yang dilebur, seperti aksesori rambut Roblox.
- **Dunia:** rumah berpapan dengan genteng dan jendela berbingkai, jalan basah yang memantul, pohon gumpal, kabut tipis, lampu hangat melawan langit biru-ungu.

## Kamera ringkas

Resep dan rumus framing: `references/kamera.md`.

- Kunci kamera berisi posisi, arah tatap, lensa, dan kemiringan sekaligus. Ubah minimal dua di antaranya dalam satu shot.
- Layar 9:16 sempit. Lebar terlihat = 2 × jarak × tan(fov/2) × 0,5625. Satu tokoh 3–3,5 unit, dua tokoh 5–6. Hitung dulu sebelum render.
- Tangan yang terangkat ke depan sering menutupi benda kunci. Cek sisi tangan mana yang dekat kamera.
- Susun dua subjek dalam kedalaman, bukan berjajar.

## Animasi dan VFX ringkas

Detail: `references/animasi-vfx.md`.

- Tulis pose kunci ekstrem, biarkan pegas di `gerak.py` membuat susulan dan lewat batas.
- Benturan = tahan 2 frame → ledakan cahaya → gelombang, percikan, batu, debu → tokoh terpental → sunyi.
- Slow motion hanya di puncak lompatan, lewat fungsi waktu `w(t)`.

## Isi kit

| File | Isi |
|---|---|
| `blender/rob.py` | Pembaca mesh Roblox, kerangka, IK kaki, rambut, topi, `Char` |
| `blender/paint.py`, `cast.json` | Pelukis baju dan 16 muka; daftar tokoh |
| `blender/gerak.py` | `poses`, `keys`, `hidup`, `lari`, `langkah`, `main` (pegas), `Kamera` |
| `blender/kota.py` | Kota malam, `buka`, `jendela`, `isi`, `rim`, `kualitas` |
| `blender/efek.py` | `percikan ekor debu gelombang batu cahaya sinar bara`, `bintang` |
| `blender/shots.py` | Contoh 12 shot utuh dan perintah render |
| `blender/lembar.py`, `deret.py` | Lembar kontak frame uji; deret frame berurutan untuk menilai gerak |
| `remotion/Final.tsx`, `Overlay.tsx`, `sfx.example.json` | Perakitan, caption, SFX per frame |
| `story.example.json` | Contoh naskah |

Kit adalah titik awal. Cerita lain butuh set, properti, dan mood sendiri; buat di `kota.py` versi cerita itu dengan bahasa bentuk yang sama.

### Aturan kode

- Semua gerak dan efek dihitung dari nomor frame dengan seed tetap, supaya satu shot bisa dirender ulang sendirian.
- Mesh Roblox dibaca dari instalasi Studio milik pengguna. Jangan menyalin file mesh ke dalam paket yang dibagikan.
- Setelah `buka()` semua referensi objek lama hangus; bangun kamera dan efek sesudahnya.
- Muka memakai kunci konstan (`constant_faces()`), kalau tidak gambarnya bergeser di antara dua ekspresi.

## Daftar mutu sebelum diserahkan

Buka lembar kontak, beberapa frame ukuran penuh, **dan deret 8–10 frame berurutan** dari shot aksi, lalu jawab satu per satu:

- [ ] Tanpa suara, 3 detik pertama sudah menunjukkan keanehannya?
- [ ] Ada gambar baru sebelum detik ke-3?
- [ ] Tiap wajah terbaca di ukuran jempol, termasuk di shot malam?
- [ ] Tidak ada kepala, tangan, atau benda kunci yang terpotong tidak sengaja?
- [ ] Kamera tidak menembus benda di awal, tengah, dan akhir shot?
- [ ] Karakter terbaca sebagai Roblox asli dari jauh?
- [ ] Gerak punya antisipasi, susulan, dan jeda? Telapak tidak meluncur?
- [ ] Shot berurutan jelas beda ukuran atau sudutnya?
- [ ] Caption tidak menutupi wajah atau benda kunci?
- [ ] Benturan terasa: ada jeda sebelum, tumpukan efek, dan reaksi sesudah?
- [ ] Audio tidak pernah hening total, narasi selalu paling jelas?
- [ ] Akhir cerita menjawab sesuatu yang sudah terlihat di awal?
- [ ] Kedipan terang tidak lebih dari 3 kali dalam satu detik?

Laporkan apa adanya: sebut yang sudah dicek dan yang belum, misalnya "audio belum didengar, hanya diukur levelnya".

## Batas aman

- Pakai *pola*, jangan jiplak. Jangan menyalin naskah, tokoh, kostum khas, nama, atau catchphrase kreator lain, termasuk "huss" dan karakter larpniverse.
- Jangan tiru suara orang sungguhan. Pakai suara TTS berlisensi atau suara pengguna sendiri.
- Avatar Roblox boleh dipakai untuk karya penggemar, tapi jangan pakai logo Roblox atau memberi kesan video resmi. Untuk iklan atau produk, minta pengguna mengecek aturan merek Roblox.
- Aksesori katalog adalah karya pembuatnya. Pakai yang dibuat sendiri, milik avatar pengguna, atau yang izinnya jelas, dan minta izin pengguna sebelum mengunduh.
- Jangan meniru avatar kreator lain.
- Musik dan SFX: buatan sendiri dari `make_sfx.py` atau yang lisensinya jelas.
- Banyak penonton genre ini anak-anak. Seram boleh, tapi tanpa darah, kekerasan rinci, atau materi dewasa.
- Ingatkan pengguna untuk mengecek aturan label konten AI dan monetisasi di platform tujuan, karena aturannya berubah-ubah.
- Jangan menjanjikan viral. Pola ini meningkatkan mutu, bukan menjamin angka.
