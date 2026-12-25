# Animasi dan VFX

## 1. Cara kerja

```python
warga('nenek', lambda t: add(poses(t, [
    (0,   {'x':0,'y':5,'yaw':20,'face':'determined','hipz':-.35,'sp':14,'aL':(120,0,0,30)}),
    (.20, {'hipz':-.62,'sp':-14,'aL':(172,0,0,46)}, 'io'),        # antisipasi
    (.36, {'z':.75,'hipz':0}, 'out'),                              # lompat
    (.46, {'z':.05,'sp':24,'aL':(84,-4,0,4)}, 'in'),               # hantam
    (.62, {'z':0,'hipz':-.4,'face':'laugh'}, 'out')]),             # serap
    hidup(t, 3)), 1, n, pegas=1.5)
```

Pose yang tidak menyebut sebuah kanal mewarisi pose sebelumnya. Setelah itu `main()` melewatkan dada, kepala, dan lengan lewat pegas: dada paling cepat, lengan kanan paling lambat. Rambut berayun dari percepatan kepala. Kaki dikunci dengan IK.

| Kanal | Arti |
|---|---|
| `x y yaw`, `z` | Tempat berdiri, arah, tinggi lompat |
| `pitch roll` | Seluruh badan condong, berputar di telapak |
| `hipx hipy hipz`, `hp hr hy` | Geser dan putar pinggul. `hipz` negatif = jongkok, lutut menekuk sendiri |
| `sp sr sy` | Dada: + membungkuk, miring, putar |
| `np nr ny` | Kepala: + menunduk, miring, menoleh |
| `aL aR` | (ke depan, ke samping, putar, siku) derajat. 170 = lurus ke atas |
| `fL fR` | Telapak: (keluar, maju, naik, 0) |
| `sq`, `face` | Gepeng, ekspresi |

`pegas`: 0,6 lesu, 1 normal, 1,5 sigap, 2,4+ untuk siklus lari (kalau terlalu rendah, ayunan lari teredam).

## 2. Aturan gerak

- **Pose kunci harus ekstrem.** Kalau di frame tunggal belum jelas maksudnya, tambah 30%.
- Antisipasi 3–6 frame berlawanan arah. Aksi 2–4 frame. Serap 4–6 frame. Diam minimal 8 frame.
- Urutan: mata/ekspresi → kepala → dada → lengan. Pegas mengurus dua yang terakhir.
- Tidak ada pose simetris. Beda lengan kiri dan kanan minimal 10°, beda waktu antar tokoh 2–6 frame.
- `hidup()` selalu ditambahkan, termasuk saat tokoh diam.
- `lari()` maju dengan kecepatan `langkah(fr, amp)`. Pakai `pelari()` supaya telapak tidak meluncur.
- Lompat: `pitch` berputar di telapak, jadi kepala berada 4–4,5 unit di depan kaki saat menerjang datar. Geser titik kakinya mundur sejauh itu.
- Slow motion: hitung semuanya dari `w(t)`, melambat ke 20–45% di puncak, lalu cepat lagi sebelum benturan.

## 3. Efek

| Fungsi | Untuk | Kunci mutu |
|---|---|---|
| `percikan` | Benturan, listrik, gesekan | Goresan sepanjang lintasan, warna turun dari putih ke merah, memantul, berkedip. `arah` + `sebar` untuk semburan, `stream` untuk sumber terus-menerus |
| `ekor` | Benda melesat | Inti putih tipis di dalam selubung warna, plus serpihan tertinggal |
| `debu` | Hantaman, langkah | Sprite awan yang sudah punya terang-gelap, hangat di awal lalu dingin. `al` ≤ 0,5 kalau di depan tokoh |
| `gelombang` | Tekanan | Cincin menipis, melambat |
| `batu` | Pecahan | Ukuran acak condong ke kecil, berputar, memantul sekali |
| `cahaya`, `sinar` | Benda ajaib | Di belakang subjek, k 0,4–0,8 |
| `bara` | Udara hidup | 25–70 titik, selalu ada |
| `kawah` | Bekas benturan | Batu miring melingkar + retakan menyala |

### Benturan besar (s10)

| Frame | Kejadian |
|---|---|
| −2…0 | Benda hampir menyentuh, kamera dan tokoh ditahan |
| 0 | Lampu 26.000 W meluruh cepat, `Flash` 0,42 di Remotion |
| 0–3 | Kamera terlempar, fov +8° |
| 0–15 | `gelombang` dua lapis selisih 3 frame |
| 0–55 | `percikan` 300 + susulan 130 lewat `stream` |
| 0–40 | `batu` 46, `debu` cincin + kolom |
| 2–14 | Tokoh terpental: melayang, jatuh duduk, kepala menyusul |
| 20+ | Bara melayang, sunyi |

Kalau terasa lemah, urutannya: jeda sebelumnya, reaksi tokoh, guncangan kamera, baru jumlah partikel.

- Satu efek utama per shot.
- Kilat terang maksimal 3 kali per detik, demi penonton fotosensitif.
