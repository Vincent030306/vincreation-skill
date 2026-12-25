# Resep momen kaget angka ("30 TON?!")

Acuan: video Ghost Army VinCreation, detik 34,6–39,2. Empat tentara mengangkat tank di depan warga. Penonton sudah tahu tanknya balon, warganya belum.

## Kenapa kena

1. **Angka lawan gambar.** 30 ton di atas kepala empat orang kurus yang senyum. Otak menolak, mata bilang iya.
2. **Penonton lebih tahu dari tokohnya.** Kita ikut ngerjain warga itu. Lucunya dari situ.
3. **Ada yang kaget mewakili kita.** Badge cuma tanda baca; yang menjual adalah muka si warga.
4. **Semua kena di titik yang sama.** Kata, potongan kamera, garis kecepatan, dan badge.
5. **Langsung disambung.** "Belum selesai!" masuk 0,4 dtk setelah kalimat habis.

## Urutan waktu (terukur dari video)

T = saat kata angkanya mulai (di video: 36,0).

| Waktu | Gambar | Suara |
|---|---|---|
| T−1,4 s/d T | Lebar. Benda raksasa memenuhi separuh atas, orangnya kecil di bawah | kalimat menuju angka |
| T | **Potong keras** ke wajah super dekat + garis kecepatan radial | "tank 30 ton" mulai |
| T+0,2 | Badge miring sudah penuh di pojok kanan atas; saksi terlonjak sampai topinya lepas | benturan pendek |
| T+0,4–0,9 | Saksi mendarat, mata bulat, mulut terbuka | angka selesai |
| T+1,1 | Orang yang mengangkat lewat dekat kamera sambil senyum | "pakai tangan kosong!" |
| T+1,4–2,4 | **Tahan** di muka saksi. Jangan dipotong, di sini orang ketawa | hening pendek |
| T+2,5 | Potong ke adegan baru | "Belum selesai!" |

Kalau ragu: potongan boleh datang 1–2 frame sebelum kata, jangan setelahnya.

## Badge

- 2–3 kata, selalu angka + satuan + `?!`. Contoh: `11.000 TON?!`, `50 PORSI?!`, `CUMA 1?!`
- Miring 5–8°, merah dengan teks putih, lebar sekitar 1/4 layar, tidak menutup wajah.
- Masuk: skala 0 → 1,15 → 1 dalam 6–8 frame. Keluar: pudar 4–6 frame, sebelum adegan ganti.
- Untuk layar HP, badge acuan agak kecil. Coba 30–35% lebar.

```tsx
// Remotion, 30 fps. mulai = frame saat angka diucapkan
const f = useCurrentFrame() - mulai;
const s = interpolate(f, [0, 4, 7], [0, 1.15, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
const o = interpolate(f, [68, 73], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
<div style={{position: "absolute", top: "15%", right: "6%", padding: "14px 28px", borderRadius: 14,
  background: "#e5383b", color: "#fff", fontSize: 72, fontWeight: 900,
  transform: `rotate(6deg) scale(${s})`, opacity: f < 0 ? 0 : o}}>30 TON?!</div>
```

## Cara bikin yang baru

Isi empat kotak. Kalau satu kosong, momennya belum jadi.

| Kotak | Tanya | Contoh gedung Indiana Bell (nyata) | Contoh fiksi |
|---|---|---|---|
| Angka | berapa persisnya? | 11.000 ton | 300 mangkok |
| Lawannya | alat/orang sekecil apa? | dongkrak yang dioperasikan tangan | satu nenek |
| Saksi | siapa yang melongo? | warga di trotoar | tukang parkir |
| Rahasia | apa yang penonton tahu duluan? | gedungnya di atas rol | neneknya punya 40 cucu |

## Variasi dari video viral

| Bentuk | Dipakai di | Kapan |
|---|---|---|
| Angka berebut di atas kepala (1 lawan 1-2-3) | stickman truk sampah, 7,7 jt | membandingkan dua cara |
| Papan harga di dunia cerita | Roblox "tidur bayar", 8,5 jt | dunia dengan aturan |
| Notifikasi HP dengan nominal | kartun seblak, 13,2 jt | cerita sehari-hari |
| Plakat emas di atas layar | Roblox tangga ke bulan, 3,8 jt | skala dongeng |
| Bos berubah ungu dan berasap | stickman rel kereta, 35 jt | reaksi tanpa angka |

**Contoh yang kurang jalan:** kartun kapal es 180 ton, sekitar 50 ribu tayangan. Angkanya disebut di detik 0,8, tapi yang tampak cuma beberapa balok es, lalu kamera masuk ke lorong gelap. Tidak ada pembanding atau saksi. Akunnya juga masih kecil, jadi hook bukan satu-satunya kemungkinan sebab.
