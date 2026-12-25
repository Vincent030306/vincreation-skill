# Artstyle: karakter Roblox asli, dunia, cahaya

## 1. Karakter

**Sumber mesh.** `rob.py` mencari `%LOCALAPPDATA%\Roblox\Versions\*\content\avatar` milik Roblox Studio dan membaca format `.mesh` versi 2. Studio y ke atas, muka −z; Blender z ke atas, muka −y. Studio harus terpasang, tidak perlu dibuka.

**Ukuran R6 (stud):** badan 2×2×1, lengan dan kaki 1×2×1, kepala lebar 1,2. Total sekitar 5,1. Jangan ubah proporsi ini; justru itu yang membuatnya dikenali.

**Supaya tidak kaku:** tiap balok dipotong tiap 0,1 unit, lalu bobot tulang dibaurkan di sekitar siku (z 2,95), lutut (z 1,0), dan pinggang (z 2,85). Saat diam siluetnya tetap R6 asli.

**Tokoh baru** cukup satu baris di `cast.json`, lalu jalankan `paint.py` lagi:

| Kunci | Pilihan |
|---|---|
| `kind` | `tee`, `hoodie`, `shirt` (+`tie`), `cardigan`, `stripe` |
| `hair` | `messy`, `swoop`, `long`, `bun`, `cap`, `beanie` |
| `emblem` | `star`, `heart` |
| lain | `glasses`, `mustache`, `blush`, `jeans`, `under`, `accent`, `brow` |

Resep tokoh yang diingat: satu warna dominan + satu siluet kepala + satu benda khas. Tokoh utama memakai warna yang tidak dipakai warga lain dan berlawanan dengan warna dunia (malam biru → jingga).

**Avatar pengguna sendiri.** Di Studio, tab Avatar → Rig Builder → My Avatar, lalu klik kanan model → Export Selection. OBJ-nya bisa menggantikan rambut dan aksesori di `_hair()`. Itu cara paling sah mendapat aksesori katalog.

## 2. Muka

16 ekspresi: neutral, happy, grin, laugh, smug, worried, shock, angry, sad, bored, blink, awe, talkA, talkB, scream, determined.

- Mata putih besar hanya untuk `shock` dan `scream`. Dipakai terus, tokohnya berubah jadi kartun lain.
- Garis tebal dan sederhana, karena dilihat di layar HP.
- Ganti ekspresi di awal gerakan, bukan setelahnya.
- Bicara: selang-seling `talkA`, `talkB`, `neutral` tiap 2–4 frame.

## 3. Dunia

- Tiga lapis: depan, subjek, latar. Rumah di ujung jalan dan bukit menutup horizon.
- Detail yang membuat set terasa mahal: papan dinding, lis sudut, genteng berderet, daun jendela, tangga teras, pagar, kotak pos, hidran.
- Jalan basah: roughness 0,1–0,5 bernoda. Pantulannya menggandakan semua cahaya, dan itu separuh dari kesan sinematik.
- Bangun kota sekali, simpan `kota.blend`, buka per shot. Membangunnya butuh beberapa menit.

## 4. Cahaya

1. Bulan biru dari samping depan, bayangan jelas.
2. Lampu dan jendela hangat sebagai lawan warna.
3. `isi()` menempel di kamera. Tanpa ini wajah malam jadi hitam. Daya naik sesuai jarak: 26 untuk 3–5 unit, 170–260 untuk 7–10, 420 untuk 11 ke atas.
4. `rim()` biru dari belakang untuk close-up.
5. Benda bercahaya selalu punya `lampu_titik` sungguhan.
6. Bloom ambang 1,1. Tone mapping Khronos PBR Neutral, karena AgX memudarkan warna jenuh khas Roblox.

Bola cahaya atau sinar di **depan** benda akan mencuci wajah dan warnanya. Taruh di belakang subjek.

Kabut harus berupa kotak terbatas. Volume di World menelan langit dan cahaya bulan.

## 5. Mood

| Mood | Langit | Lawan warna | Emosi |
|---|---|---|---|
| Malam ajaib | biru tua → ungu | emas | takjub, misteri |
| Horor | biru pekat, kabut dekat | satu warna menyala | ancaman |
| Senja | jingga → ungu | biru baju tokoh | kalah, haru |
| Siang | biru jenuh | merah, kuning | komedi |
| Salju | biru muda | merah, kayu | lega |

Kit berisi malam ajaib. Mood lain dibuat dengan mengganti gradasi langit, warna dan arah matahari, kepadatan kabut, serta daya jendela di `bangun()`.
