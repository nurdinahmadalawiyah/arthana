# Koleksi PNG transparan maskot kucing tuxedo

Paket ini berisi **24 pose × 5 profil = 120 PNG terpisah**. Setiap PNG memuat satu pose pada kanvas **1024 × 1024 piksel**, dalam mode **RGBA dengan latar transparan**. Karakter menggunakan gaya 3D clay, pola hitam-putih, mata amber madu, dan gantungan koin emas.

## Folder profil

| Folder              | Profil finansial      | Warna tas dan tali |
| ------------------- | --------------------- | ------------------ |
| `50_30_20_biru`     | 50/30/20 Rule         | Biru               |
| `kakeibo_hijau`     | Okane Kakeibo         | Hijau              |
| `zero_based_kuning` | Zero-Based Budgeting  | Kuning             |
| `sinking_fund_ungu` | Sinking Fund Strategy | Ungu               |
| `fire_merah`        | FIRE Mode             | Merah              |

Setiap folder memiliki nomor pose **01–24** dengan nama file yang sama. Contoh: `50_30_20_biru/pose_21_uang_masuk.png`. Dengan susunan ini, aplikasi dapat memilih folder berdasarkan profil dan memilih nomor pose berdasarkan aktivitas.

## Isi pendamping

- `pose_catalog.csv`: daftar 24 pose, kode stabil, label, dan konteks penggunaannya.
- `asset_manifest.csv`: daftar seluruh PNG, profil, ukuran, mode warna, jumlah piksel transparan, dan checksum SHA-256.
- `tools/export_pngs.py`: skrip ekspor yang digunakan untuk menyesuaikan ukuran PNG sambil mempertahankan rasio aspek dan channel alpha. Skrip menggunakan Python dan Pillow; pembuatan karakter dilakukan terpisah.

## Daftar pose

| Nomor | Pose             |
| ----- | ---------------- |
| 01    | Halo!            |
| 02    | Catat dulu       |
| 03    | Mikir dulu       |
| 04    | Cek budget       |
| 05    | Nabung           |
| 06    | Target tercapai! |
| 07    | Gold Vault       |
| 08    | Santai           |
| 09    | Lihat di sini    |
| 10    | Beres!           |
| 11    | Tunggu sebentar  |
| 12    | Belum ada data   |
| 13    | Lagi cari        |
| 14    | Ada pengingat    |
| 15    | Coba lagi, yuk   |
| 16    | Kamu bisa!       |
| 17    | Bagi budget      |
| 18    | Rancang budget   |
| 19    | Kejar target     |
| 20    | Siap berangkat   |
| 21    | Uang masuk       |
| 22    | Jeda dulu        |
| 23    | Intip minggu ini |
| 24    | Pindah kantong   |

## Empat pose tambahan

- **21 · Uang masuk:** membuka dompet dan menangkap koin; untuk pemasukan bulanan atau pencatatan gaji.
- **22 · Jeda dulu:** telapak terangkat lembut sambil menahan keranjang belanja; untuk pengingat batas harian atau belanja impulsif.
- **23 · Intip minggu ini:** membuka gulungan grafik pengeluaran; untuk ringkasan mingguan atau Arthana Pulse. Grafik pada properti merupakan ilustrasi.
- **24 · Pindah kantong:** memindahkan satu koin dari kantong anggaran penuh ke kantong yang hampir kosong. Kedua kantong anggaran merupakan properti terpisah dari tas selempang.

## Penggunaan

Warna tas mengikuti **profil pengguna**, sementara pose mengikuti **aktivitas**. Pengguna Zero-Based, misalnya, memakai tas kuning pada pose mencatat, menabung, maupun selebrasi. Nama atau ikon profil tetap dapat ditampilkan oleh antarmuka aplikasi.

PNG tidak memuat judul, nomor, atau bingkai lembar katalog. Label berada pada nama file dan CSV. Area transparan dapat ditampilkan di atas latar aplikasi; warna yang terlihat di area tersebut mengikuti latar penampil gambar.

Ekspor mempertahankan rasio aspek karakter dan seluruh properti, lalu menempatkannya pada kanvas persegi transparan. Pose yang melebar, seperti bersantai atau membuka gulungan, memiliki ruang kosong yang berbeda dari pose berdiri.
