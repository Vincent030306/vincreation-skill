# Cerita, hook, dan naskah

## 1. Mesin premis

Rumus: **hal biasa + satu aturan yang diubah + akibat yang terlihat + seseorang yang dirugikan.**

| Tipe | Pola | Contoh orisinal |
|---|---|---|
| Benda raksasa | Kota hidup di/pada X | Kota di dalam saku celana raksasa yang sedang jalan |
| Aturan tubuh | Setiap orang punya X yang terlihat | Tinggi badan berubah sesuai jumlah janji yang ditepati |
| Aturan hukum | X dilarang/wajib | Semua orang wajib jalan mundur setelah jam 6 |
| Ekonomi aneh | X adalah uang/listrik | Bintang jatuh jadi listrik kota |
| Warna/tanda | Warna X berarti Y | Bayangan orang yang berbohong berwarna hijau |
| Waktu | X terjadi tiap Y | Gravitasi libur setiap hari Minggu |
| Rahasia | Semua orang takut/percaya X | Tidak ada yang ingat siapa yang membangun pintu di alun-alun |

**Saringan premis.** Lanjut hanya kalau semua jawabannya ya:
1. Bisa digambar dalam satu frame tanpa teks?
2. Anak 10 tahun paham dalam 3 detik?
3. Langsung terpikir 5 akibat konyol atau seram?
4. Ada orang yang paling dirugikan? Dia tokoh utamanya.
5. Ada kebenaran tersembunyi yang membalik aturan itu?
6. Bisa dibuat dari bentuk sederhana? Hindari air detail, kain, dan kerumunan ribuan orang yang harus berakting.

## 2. Hook 3 detik

Tiga hal harus kena bersamaan: **gambar aneh yang bergerak**, **kalimat aturan**, **pertanyaan yang belum dijawab**.

| Jenis | Kalimat | Gambar pertama |
|---|---|---|
| Skala | "Di kota ini, kami tinggal di atas ..." | Mundur cepat dari orang ke benda raksasa |
| Kecuali aku | "Di kota ini, semua orang bisa ..., kecuali aku." | Semua melakukan, satu orang tidak |
| Larangan | "Di kota ini, jangan pernah ..." | Seseorang melakukannya dan langsung kena akibat |
| Kode warna | "Di kota ini, ... menyala, dan warnanya menunjukkan ..." | Beberapa warna sekaligus |
| Angka | "Di dunia ini, semua orang lahir dengan ..." | Angka di atas kepala, naik, lalu nol |
| Taruhan pribadi | "Di dunia ini, ... Dan punyaku mengincar adikku." | Ancaman dan korban dalam satu frame |

Hindari: sapaan, "bayangkan kalau", penjelasan sejarah kota, layar hitam, judul, dan shot pembuka yang diam.

**Shot kedua** harus membuktikan aturan dengan contoh nyata, sebelum detik ke-3.

## 3. Menjaga penonton

- **Celah kecil tiap 8–12 detik:** ajukan pertanyaan baru sebelum yang lama terjawab.
- **"Tapi" dan "jadi", bukan "lalu".** Kalau dua adegan cuma bisa disambung "lalu", salah satunya bisa dibuang.
- **Naik terus:** tiap contoh lebih besar, lebih dekat ke tokoh, atau lebih merugikan daripada sebelumnya.
- **Tanam lalu panen.** Benda kunci muncul minimal 3 kali: sekilas, disalahartikan, dijelaskan.
- **Jeda sebelum benturan:** satu shot sunyi (ambience saja) 0,4–0,8 dtk. Tanpa jeda, puncak tidak terasa.

## 4. Akhir

| Jenis | Cara | Cocok untuk |
|---|---|---|
| Sudah di depan mata | Jawaban ada di frame pertama | Lucu/hangat; mendorong putar ulang |
| Keinginan terbalik | Dapat yang dimau, ternyata tidak enak | Komedi |
| Aturan baru | Aturan dicabut, diganti yang lebih parah | Satir |
| Salah sangka | Yang ditakuti ternyata melindungi | Emosional |
| Potong di puncak | Berhenti di kalimat paling mengganggu | Horor |
| Bersambung | Berhenti sebelum wajah/jawaban terlihat | Seri. Pakai hanya kalau bagian 2 benar-benar dibuat |

Shot terakhir sebaiknya mirip shot pertama (sudut, warna, atau pose) supaya putaran ulang terasa mulus.

## 5. Gaya narasi

- Orang pertama, kala kini, datar, percaya diri. Narator tidak tahu bahwa dunianya aneh.
- 4–12 kata per kalimat. Selang-seling panjang dan sangat pendek.
- Detail spesifik mengalahkan kata sifat. Bukan "sudah lama", tapi "sejak umur sembilan. Sekarang empat puluh satu."
- Dialog pendek dan jarang; tiap tokoh satu kalimat khas.
- Tulis angka dengan huruf supaya TTS dan caption cocok.
- **Bahasa Indonesia:** pakai "aku", "nggak", "bakal", "cuma". Nama sehari-hari (Bimo, Sari, Pak RT). Kata Indonesia lebih panjang daripada Inggris, jadi 150–180 kata/menit sudah terasa cepat.
- **Bahasa Inggris:** kontraksi, 180–210 kata/menit.

**Bunyi khas (opsional, sangat kuat).** Ciptakan satu bunyi atau cara bicara yang bisa ditirukan, muncul 3 kali, dan artinya berubah tiap kali. Harus lahir dari aturan dunia, bukan ditempel.

## 6. Bentuk `story.json`

```json
{
  "title": "...", "voice": "id-ID-ArdiNeural", "rate": "+30%", "pitch": "+12Hz", "fps": 30,
  "world": {"rule": "...", "color": "warna = arti", "secret": "kebenaran yang membalik aturan"},
  "shots": [
    {"id": "s01", "beat": "hook", "vo": "Di kota ini, ...", "size": "EWS", "move": "pullOut",
     "mood": "night", "action": "apa yang TERLIHAT terjadi", "vfx": ["Trail"], "sfx": ["whoosh"], "hot": ["bintang"]}
  ]
}
```

- `beat`: hook, rule, proof, hero, escalation, turn, payoff, loop
- `size`: EWS, WS, MS, CU, ECU, INSERT, POV
- `move`: pushIn, pullOut, orbit, dolly, follow, static
- `mood`: day, golden, night, horror, snow
- `hot`: kata yang diwarnai di caption, paling banyak satu per shot
- `vo` tidak boleh kosong karena waktu shot diambil dari kata. Untuk momen bisu, beri waktu ekstra lewat titik/koma di naskah, atau bagi satu shot menjadi beberapa sudut di dalam komponennya.

`action` yang bagus menyebut gerakan: bukan "Rina sedih", tapi "Rina menurunkan jaringnya pelan, lampu rumahnya satu-satunya yang mati".
