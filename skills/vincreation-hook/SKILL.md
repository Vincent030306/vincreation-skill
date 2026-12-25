---
name: vincreation-hook
description: Cari hook yang sedang viral di TikTok/Shorts lalu bikin hook orisinal untuk video pendek, gaya apa pun (kartun 3D, stickman, Roblox, tanah liat, horor). Mencakup cara riset video viral dan artstyle yang lagi naik, rumus kalimat dan gambar 3 detik pertama, momen kaget angka seperti "30 TON?!", hook ulang di tengah video, dan penilaian. Pakai setiap kali pengguna minta hook, pembuka video, "biar orang gak skip", ide video viral, analisis kenapa sebuah video viral, artstyle yang lagi rame, atau sebelum menulis naskah video pendek VinCreation, walaupun tidak menyebut kata "hook".
argument-hint: "[topik atau link video]"
---

# VinCreation Hook

Hook bukan cuma kalimat. Hook = **gambar + kalimat + pertanyaan di kepala penonton**, ketiganya kena sebelum detik ke-3.

| Permintaan | Kerjakan |
|---|---|
| "Bikinin hook buat topik X" | Bagian 2 → 5. Riset hanya kalau topiknya butuh fakta |
| "Cari yang lagi viral" / "artstyle apa yang rame" | Bagian 1, lalu perbarui `references/contoh-viral.md` |
| "Bedah video ini" (link) | Bagian 1 langkah 3–5 |
| "Mau yang kayak 30 TON?!" | `references/momen-kaget.md` |

## 1. Cara cari hook viral

1. **Kumpulkan calon.** Buka `tiktok.com/tag/<tag>` di browser. Mulai dari `animasi`, `stickman`, `claymation`, `3danimation`, `animationstory`, `ceritaanimasi`, lalu tag topiknya. Blog "tren TikTok" kebanyakan jualan alat, jadi pakai cuma sebagai petunjuk nama.
2. **Saring pakai angka asli.** Patokan: tayang ≥1 juta, like ≥300 ribu, umur ≤60 hari. Tanggal bisa dihitung dari ID video. Jalankan `STAT()` dari `scripts/intip.js` di halaman videonya. Buka satu per satu; cek massal cepat ditolak TikTok. Kalau ditolak atau muncul captcha, berhenti dan jangan diakali.
3. **Lihat 0–11 detik per frame** dengan `LEMBAR()`. Catat: apa yang bergerak di frame 0, kata pertama, detik gambar pertama ganti, detik "keanehan" kelihatan, angka yang muncul, reaksi orang lain.
4. **Bandingkan dalam akun yang sama.** Ambil yang paling laku dan yang paling sepi. Gaya dan pengikutnya sama, jadi bedanya lebih mungkin dari ide dan hook. Ini langkah paling berguna, jangan dilewati.
5. **Cari sumber asli.** Akun "FOLLOW FOR PART 2" sering cuma unggah ulang. Pelajari aslinya, sebut sumbernya.
6. **Tulis polanya, bukan kalimatnya.** Ambil rumus. Jangan salin naskah, tokoh, atau alur kreator.

Jujur soal batasnya: tayangan tinggi tidak membuktikan hook-nya penyebab. Pisahkan **terlihat** (ada di frame/angka) dari **dugaan**. Retensi orang lain tidak bisa dilihat.

## 2. Rumus utama: "Dia ngapain?!"

Pola terkuat dari riset Desember 2026, muncul di stickman 3D luar negeri dan kartun petani Indonesia:

> **[Orang] + [melakukan hal yang kelihatan salah/gila] + [ke benda yang mahal/penting] + [detail persis]**
> lalu **orang lain bereaksi** → baru dijelaskan kenapa itu masuk akal.

Kenapa kena: penonton langsung punya pertanyaan ("kok dirusak?"), dan jawabannya cuma ada kalau nonton terus. Lebih kuat daripada kalimat tanya, karena pertanyaannya muncul sendiri.

| Bahan | Lemah | Kuat |
|---|---|---|
| Aksi | "ada cara unik..." | gergaji, tumpahin, bengkokin, bakar, kubur, angkat |
| Benda | "sesuatu" | rel kereta, sawah sendiri, gedung penuh orang |
| Detail | "banyak", "besar" | 39 kaki, 50 porsi, 11.000 ton |
| Reaksi | narator bilang "gila!" | bos ungu ngamuk, tetangga ngakak, warga melongo |

**Kalimat pertama maksimal 12 kata, mulai dari subjek + aksi.** Bukan salam, latar tahun, atau "tahukah kamu".

## 3. Tujuh jenis hook

| # | Jenis | Pola | Cocok untuk |
|---|---|---|---|
| 1 | **Aksi ngaco** | Dia [aksi salah] ke [benda penting] | sejarah, sains, tips |
| 2 | **Angka mustahil** | [orang kecil] vs [angka raksasa], alatnya sepele | sejarah, rekor |
| 3 | **Diketawain dulu** | Dia kasih peringatan aneh, semua orang ketawa | penemu, tokoh diremehkan |
| 4 | **Aturan dunia** | Di kota ini, [hal biasa] harus [aturan aneh + harga] | Roblox |
| 5 | **Pesanan janggal** | Hal sehari-hari + satu detail yang tidak beres | cerita lokal, horor lucu |
| 6 | **Satu syarat** | Boleh minta apa saja, tapi [syarat yang bikin masalah] | tanah liat, dongeng |
| 7 | **Rekor mau pecah** | [N tahun] tanpa sekali pun gagal. Lalu suatu pagi... | drama pekerjaan |

Bukti dan bedah tiap jenis: `references/contoh-viral.md`. Untuk Roblox, lengkapi dengan `cerita-dan-hook.md` milik skill Roblox Town Story.

## 4. Susunan gambar 0–8 detik

| Detik | Gambar | Suara/teks |
|---|---|---|
| 0,0 | **Aksi sudah berjalan.** Tidak ada layar hitam, logo, fade-in, orang diam | Kata pertama mulai ≤0,3 dtk |
| 0,3–2 | Kamera mendekat ke titik anehnya; ada percikan/cipratan | Kalimat aksi selesai |
| 2–3 | Bukti: lebar, supaya skala atau kerusakannya kelihatan | Angka persis |
| 3–5 | Reaksi orang lain, wajah ≥1/3 layar | Ejekan/kaget, 1 kalimat |
| 5–8 | Mulai alasan, atau taruhannya naik | "Soalnya...", "Padahal..." |

- Tes bisu: tanpa suara, keanehannya tetap kebaca dari gambar.
- Teks per kata/frasa di area aman (hindari 15% atas, 20% bawah, sisi kanan).
- Potongan kamera tidak wajib cepat. Yang wajib: ada perubahan atau informasi baru tiap ±2 detik.

## 5. Hook ulang di tengah

Taruh satu tiap 8–15 detik. Bentuknya:
- **Momen kaget angka** ("30 TON?!"): resep di `references/momen-kaget.md`. Maksimal 2 per menit, biar tetap mahal.
- **Sambungan:** "Belum selesai!", "Tapi ada satu masalah." Harus langsung diikuti hal baru.
- **Kelihatan gagal:** semua orang yakin dia salah, tepat sebelum hasilnya kebukti.
- **Barang bukti:** struk, notifikasi, tagihan, ulasan Google Maps. Penonton membaca sendiri, jadi ikut menyelidiki.

Alur 60 detik yang bisa ditiru (utuh di video sawah 11,8 jt, sebagian di rel kereta 35 jt): aksi ngaco → diejek → kelihatan gagal → ternyata berhasil → penjelasan singkat → si pengejek kena batunya.

## 6. Bikin dan nilai

1. Kumpulkan 5 fakta/detail teraneh dari topik. **Topik nyata: cek ke ≥2 sumber**, terutama angkanya. Kalau sumber beda, pakai angka yang disepakati atau hilangkan.
2. Cari adegan paling gila di seluruh cerita. **Coba jadikan detik ke-0.** Adegan terbaik sering terkubur di tengah.
3. Tulis 6 hook dari minimal 4 jenis berbeda. Tiap hook: kalimat + gambar frame 0 + reaksi.
4. Nilai 0–2 per baris, buang yang di bawah 9:

| Nilai | 0 | 2 |
|---|---|---|
| Aneh | biasa | "lah, kok gitu?" |
| Kelihatan | butuh penjelasan | kebaca tanpa suara |
| Persis | "banyak/besar" | angka atau benda spesifik |
| Taruhan | tidak ada yang rugi | ada yang bisa celaka, malu, bangkrut |
| Cepat | keanehan >4 dtk | keanehan ≤2 dtk |
| Jujur | isi tidak menjawab | dijawab penuh di video |

**Jujur wajib 2**, berapa pun totalnya. Hook bohong bikin orang kabur dan akun kehilangan kepercayaan.

5. Serahkan 3 terbaik dengan format ini, tandai satu pilihan utama:

```
HOOK 1 (jenis, nilai/12) ⭐
Kalimat : ...
Frame 0 : ...
Dtk 2–5 : ... (reaksi siapa)
Teks/badge : ...
Terjawab di : detik/adegan mana
```

### Contoh jadi

Topik: gedung Indiana Bell diputar 90° tahun 1930, sekitar 600 karyawan tetap kerja di dalam (fakta nyata).

```
HOOK 1 (angka mustahil, 12/12) ⭐
Kalimat : "Mereka muter gedung 11.000 ton, padahal orangnya masih kerja di dalam."
Frame 0 : pekerja mendorong tuas dongkrak, gedung di belakangnya sudah bergeser
Dtk 2–5 : karyawan di jendela santai ngetik, warga di trotoar melongo
Teks/badge : "11.000 TON?!" pas kata "sebelas ribu"
Terjawab di : dongkrak + rol, geser pelan sampai karyawan tidak terasa
```

## Hindari

- Kalimat tanya pelajaran ("Bagaimana cara kerja...?") sebagai kalimat pertama.
- "Bayangin!" sendirian. Boleh kalau **gambar anehnya sudah tampil di frame yang sama**; kalau tidak, 1 detik pertama terbuang.
- Angka besar tanpa pembanding di layar. "180 ton" yang cuma disebut kalah dari tank di atas kepala empat orang.
- Menjanjikan video pasti viral. Yang bisa dilakukan: bikin 2–3 versi pembuka, unggah, lalu lihat retensi 3 detik di analitik sendiri.
