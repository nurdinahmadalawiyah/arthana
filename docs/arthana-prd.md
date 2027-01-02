# Product Requirements Document (PRD)

**Project Name:** Gen Z Financial Planner App (Nama Sementara)
**Document Status:** Draft / Ideation
**Target Platform:** Mobile App (iOS & Android)

## 1. Product Overview

Aplikasi _financial planner_ mobile-first yang dirancang khusus untuk Gen Z dan milenial. Menggabungkan pendekatan psikologi keuangan melalui _Budgeting Method Recommendation Engine_, manajemen _cashflow_ yang _frictionless_, serta fitur lokalisasi unik berupa _Gold Tracker_. Aplikasi ini menggunakan pendekatan komunikasi (_copywriting_) gaya Gen Z yang kasual, _relatable_, dan tidak kaku (membunuh kesan "_spreadsheet vibes_").

## 2. Target Audience

- **Demografi:** Gen Z dan Milenial muda (usia 18 - 30 tahun).
- **Karakteristik:** Baru mulai berpenghasilan, sering merasa kesulitan menabung karena gaya hidup (pengeluaran impulsif), butuh bimbingan finansial yang tidak menggurui, dan menyukai UI yang estetis serta _dark mode_.
- **Pain Points:**
  - Bingung mulai _budgeting_ dari mana ("_blank state hell_").
  - Aplikasi keuangan tradisional terasa mengintimidasi dan membosankan.
  - Kesulitan melacak aset emas fisik/digital yang populer di Indonesia.

## 3. Key Objectives & Success Metrics

- **Objective:** Meningkatkan retensi pengguna dalam mencatat keuangan harian dengan memberikan _setup_ otomatis dan _feedback_ yang menghibur.

### 3.1. Indikator keberhasilan

Hitung pengguna unik berdasarkan profil yang sama di satu perangkat, termasuk saat tamu menautkan Google. Gunakan hari kalender pada zona waktu pelaporan yang sama. Untuk metrik berbasis kelompok, tentukan kelompok dari tanggal kejadian awal dan bandingkan kelompok dengan lama pengamatan yang sama.

| KPI                      | Cara menghitung                                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Penyelesaian kuis        | Persentase percobaan kuis yang mencapai `quiz_completed` dari semua `quiz_started`. Pisahkan per versi kuis.                                                       |
| Penyelesaian onboarding  | Persentase pengguna yang menyimpan budget pertama setelah memulai kuis pertama.                                                                                    |
| Penerimaan rekomendasi   | Persentase setup pertama dengan `accepted_recommendation=1` dari seluruh setup pertama yang memiliki rekomendasi.                                                  |
| DAU pencatatan transaksi | Jumlah pengguna unik yang memicu `transaction_created` pada hari tersebut. Gunakan hari pencatatan, termasuk saat pengguna memasukkan transaksi bertanggal lampau. |
| Retensi D1, D7, D30      | Dari pengguna yang pertama kali mencatat transaksi pada hari D0, hitung persentase yang kembali mencatat tepat pada hari ke-1, ke-7, dan ke-30 secara terpisah.    |
| Pencapaian target        | Persentase target yang pernah mencapai 100% dari seluruh target yang dibuat pada bulan yang sama. Pisahkan Sinking Funds (Fase 1) dan Gold Goals (Fase 2).         |
| Konversi tamu ke Google  | Persentase profil yang berhasil menautkan Google dari seluruh profil yang pertama kali masuk sebagai tamu.                                                         |

Pantau persentase pengguna yang bebas dari crash per versi aplikasi dan platform selama periode yang sama di Crashlytics. [Spesifikasi event dan kriteria penerimaan](#47-analytics-dan-stabilitas-aplikasi)

## 4. Core Features & Requirements

### 4.1. Budgeting Method Recommendation Engine (Signature Feature)

- **Deskripsi:** Kuis interaktif saat _onboarding_ untuk menentukan profil keuangan pengguna.
- **Input (Quiz):** Gaya _spending_, tingkat impulsivitas, tujuan finansial utama, dan tingkat kenyamanan _budgeting_.
- **Output:** Rekomendasi metode _budgeting_ berdasarkan lima jawaban. Pengguna bebas memilih metode lain. Hasil merupakan rekomendasi preferensi, bukan penilaian psikologis atau jaminan kecocokan berdasarkan kondisi finansial.
- **Sumber pertanyaan:** Konfigurasi TypeScript lokal dengan lima pertanyaan, lima opsi per pertanyaan, versi kuis, dan terjemahan ID/EN. Kuis berjalan offline tanpa API, database pertanyaan, maupun AI. Konten diperbarui bersama pembaruan aplikasi.
- **Scoring:** Satu poin untuk metode yang dipetakan oleh setiap jawaban akhir. Metode dengan skor tertinggi direkomendasikan. Untuk skor seri, pilih metode yang termasuk skor tertinggi berdasarkan jawaban Q3 → Q4 → Q5 → Q1 → Q2. Jawaban yang sama selalu menghasilkan rekomendasi yang sama.
- **Sesi:** Jawaban, skor, rekomendasi, dan pilihan sementara hanya di memori. Pilihan akhir disimpan sebagai metode aktif setelah setup pertama berhasil atau konfirmasi kuis ulang. Kembali, mengganti jawaban, atau batal tidak mengubah data yang telah tersimpan.
- **Kuis ulang:** Pengguna yang sudah onboarding dapat mengulang dari Profil. Saat metode baru diterapkan dari Profil atau kuis ulang, aplikasi memperbarui persona aktif, tema, dan metode budget bulan berjalan tanpa menjalankan setup awal. Pemasukan rencana, nominal limit, saldo kantong, transaksi, Goals, dan metode periode lampau tetap tersimpan. Periode yang baru dibentuk berikutnya memakai pembagian default metode baru. Jika penyimpanan gagal, pilihan dan warna pratinjau tetap tampil agar pengguna bisa mencoba lagi. Jika pengguna membatalkan, tema kembali mengikuti metode yang tersimpan.
- **Supported Methods (Financial Profile Badge):**
  1. Okane Kakeibo (The Zen Accountant)
  2. 50/30/20 Rule (The Balanced Harmonist)
  3. Zero-Based Budgeting (The Money Architect)
  4. Sinking Fund Strategy (The Goal Crusher)
  5. FIRE Mode - Advanced (The Freedom Fighter)

### 4.2. Auto Budget Setup (Smart Templates)

- **Deskripsi:** Pembuatan kategori dan limit otomatis setelah kuis selesai pada onboarding pertama. Setup awal tidak boleh menimpa periode yang sudah ada.
- **Budget bulanan:** Periode baru menyalin rencana valid terakhir jika metode aktif sama dan tidak ada jadwal untuk memakai template baru. Setelah pengguna mengganti metode, periode yang baru dibentuk berikutnya memakai pembagian default metode aktif dan pemasukan rencana terakhir. Periode yang sudah tersimpan tetap utuh. Pengaturan menyediakan editor untuk periode berjalan; perubahan alokasi wajib seimbang dengan pemasukan rencana dan tidak mereset transaksi, saldo kantong, Goals, atau histori. Preset kategori membuka editor yang sama. Pengguna dapat mengembalikan alokasi draft ke proporsi template menggunakan pemasukan yang sedang diedit, tanpa mengubah kategori arsip. Perubahan baru tersimpan setelah konfirmasi CTA simpan.
- **Label kategori:** Dashboard dan form kantong mengikuti label dan urutan kategori Budget Bulanan untuk metode periode berjalan. Form tambah/edit pengeluaran dan Detail Transaksi memakai label metode pada bulan tanggal transaksi. Filter memakai label metode dari bulan atau rentang tanggal yang dipilih. Gunakan label umum untuk Semua tanggal dan rentang yang mencakup beberapa metode. Jika suatu bulan belum memiliki periode, gunakan metode aktif profil untuk bulan itu.
- **Implementasi:** Module `onboarding` mengelola akses, lifecycle, pemasukan, preview, saldo awal, setup target opsional, dan penyelesaian setup. Module `quiz` memberikan pilihan metode milik profil aktif, `budget` memvalidasi dan menyimpan alokasi secara atomik, dan `auth` memuat kembali status selesai untuk profil yang sama. Tidak ada penyimpanan baru khusus onboarding.
- **Setup Target (Sinking Fund):** Setelah Cash Setup berhasil, hanya pengguna yang memilih metode Sinking Fund pada onboarding pertama ditawari membuat satu target tabungan. Form Goals yang sama digunakan untuk nama, nominal, tanggal opsional, dan ikon. Saran setoran bulanan serta estimasi jumlah bulan memakai alokasi Target Utama aktual yang telah tersimpan; jika tanggal pilihan memerlukan setoran melebihi alokasi, tampilkan informasi tanpa memblokir pembuatan. Pengguna dapat memilih Nanti aja. Target disimpan melalui alur Goals yang sudah ada tanpa memotong Cash, membuat setoran, atau mengubah budget. Budget dan Cash sudah persisten sebelum langkah ini; jika aplikasi ditutup, pengguna masuk Dashboard tanpa mengulang kuis. Dashboard mengajak pengguna Sinking Fund yang belum memiliki target untuk membuat target pertama. Metode lain dan kuis ulang tidak memasuki langkah ini.
- **Requirement:**
  - Sistem men-generate **kategori budget** berdasarkan metode yang terpilih dan mengatur proporsi limit sesuai persentase metode tersebut terhadap _income_ pengguna. Mencegah _blank state_.
  - **Daftar Kategori & Persentase Default per Profil Finansial:**
    1. **50/30/20 Rule (_The Balanced Harmonist_):** Kebutuhan (`50%`, _spending_), Gaya Hidup (`30%`, _spending_), Tabungan & masa depan (`20%`, _saving/investing_).
    2. **Okane Kakeibo (_The Zen Accountant_ — _editable_):** Needs · Pokok (`50%`, _spending_), Wants · Keinginan (`25%`, _spending_), Pengalaman & tabungan (`25%`, _saving/culture_).
    3. **Zero-Based Budgeting (_The Money Architect_ — _editable_):** Tagihan & Kebutuhan (`55%`, _spending_), Pengeluaran Harian (`25%`, _spending_), Tabungan & target (`20%`, _saving/goals_).
    4. **Sinking Fund Strategy (_The Goal Crusher_ — _editable_):** Kebutuhan Rutin (`55%`, _spending_), Target Utama (`30%`, _saving/sinking fund_), Gaya Hidup (`15%`, _spending_).
    5. **FIRE Mode (_The Freedom Fighter_):** Investasi & Kebebasan (`70%`, _investing_), Kebutuhan Pokok (`20%`, _spending_), Gaya Hidup (`10%`, _spending_).
  - **Kategori budget** menentukan tujuan alokasi dan limit. **Kantong (_Pocket_)** menunjukkan tempat uang disimpan, misalnya Cash, GoPay, atau rekening BRI. Satu kantong dapat digunakan untuk beberapa kategori, dan satu kategori dapat digunakan di beberapa kantong. Shortcut **Lihat semua** dan pencarian dari detail kategori hanya menampilkan kantong anggota kategori tersebut; daftar kantong dari dashboard tetap menampilkan seluruh kantong.
  - Saat membuat atau mengedit kantong, pengguna dapat memilih ikon bawaan atau memilih dan memotong gambar dari galeri dengan rasio 1:1. Aplikasi mengecilkan hasil potongan dan menyimpannya bersama kantong di SQLite lokal. Gradasi kartu mengikuti warna rata-rata bagian gambar yang terlihat.

### 4.3. Core Budget Tracker

- **Deskripsi:** Fitur _survival_ dasar untuk pencatatan _cashflow_.
- **Requirement:**
  - Saat mencatat pemasukan, pengguna memilih kantong tujuan. Saat mencatat pengeluaran, pengguna memilih satu kantong sumber dana dan satu kategori budget. Pengeluaran mengurangi saldo kantong dan sisa limit kategori yang dipilih. Contohnya, pembayaran transport dari GoPay mengurangi saldo GoPay dan limit Kebutuhan, sedangkan pembelian kopi dari GoPay mengurangi saldo GoPay dan limit Gaya Hidup.
  - Pengeluaran bertanggal bulan lampau tetap bisa disimpan saat belum ada alokasi untuk kategori yang dipilih. Catat pengeluaran di tanggal aslinya, sesuaikan saldo kantong, dan tampilkan sebagai pengeluaran di luar budget pada laporan bulan tersebut. Jangan membuat alokasi atau menyalakan penanda impulsif secara otomatis untuk transaksi tanpa alokasi ini.
  - Subkategori pengeluaran _customizable_: pengguna memilih nama dan ikon, baik dari detail kategori budget maupun pemilih kategori pada form tambah/edit transaksi. Setelah disimpan, subkategori baru otomatis terpilih pada form transaksi. Jika dibatalkan, pemilih kategori kembali dengan pilihan sebelumnya. Ikon tersimpan per profil; subkategori lama tanpa ikon memakai ikon default.
  - Dashboard visual untuk ringkasan sisa limit harian/mingguan/bulanan.
  - **Ringkasan keuangan bulanan:** buka dari shortcut Lihat laporan pada card sisa budget dashboard. Tampilkan pemakaian per kategori, grafik serta ringkasan arus uang masuk/keluar dan impulsif berdasarkan bulan pilihan, dan saldo kantong terkini (bukan saldo historis). Gunakan label kategori dan alokasi dari metode periode budget yang dipilih. Jika bulan itu tidak memiliki rencana, gunakan alokasi dan label periode berjalan dengan keterangan yang sesuai. Jika alokasi periode berjalan juga belum tersedia, gunakan label metode aktif dan tampilkan keterangan ketidaktersediaan budget. Transfer dan setoran target tidak dihitung sebagai pemasukan/pengeluaran. Pratinjau PDF/CSV tersedia sebagai UI slicing; pembuatan dan berbagi file belum diimplementasikan.
  - **Aturan Perhitungan Limit Universal (5 Profil Finansial):**
    - Limit aman harian menggunakan total **sisa anggaran kategori pengeluaran (_spending_)** dibagi sisa hari pada siklus bulan berjalan. Limit mingguan menggunakan dasar anggaran yang sama. Porsi tabungan, _sinking fund_, dan investasi yang sudah disisihkan dikecualikan. Pada metode _50/30/20_, perhitungan memakai sisa anggaran Kebutuhan dan Gaya Hidup. Pada _Kakeibo_, perhitungan memakai Needs · Pokok dan Wants · Keinginan. Pada _Zero-Based Budgeting_, perhitungan memakai Tagihan & Kebutuhan dan Pengeluaran Harian. Pada _Sinking Fund Strategy_, perhitungan memakai Kebutuhan Rutin dan Gaya Hidup. Pada _FIRE Mode_, perhitungan memakai Kebutuhan Pokok dan Gaya Hidup.
  - **Pengeluaran Impulsif (_Smart Auto-Flag + Manual Override_):**
    - Terdapat _toggle_ "Pengeluaran Impulsif" pada form input transaksi yang bisa dinyalakan/dimatikan secara manual oleh pengguna.
    - **Deteksi Otomatis (_Over-Limit_):** Saat pengguna mencatat pengeluaran dan transaksi tersebut melewati **sisa limit harian** atau **sisa limit kategori terkait** (limit habis/minus), _toggle_ otomatis aktif (_auto-ON_) sebagai pengingat, namun pengguna tetap dapat mematikannya jika transaksi tersebut merupakan kebutuhan mendesak.
  - **Peringatan saldo dan dana tabungan.** Sebelum menyimpan pengeluaran yang memakai dana tabungan atau membuat saldo kantong minus, tampilkan dampaknya dan minta konfirmasi. Pengguna bisa mengubah transaksi atau tetap menyimpannya.
    - Misalnya, jika saldo BRI Rp1.000.000 dan Rp400.000 sudah disisihkan untuk tabungan, pengeluaran Rp700.000 dari BRI memicu peringatan karena akan memakai Rp100.000 dari dana tabungan.
    - Pengeluaran dan transfer bertanggal lampau hanya boleh menggunakan dana target yang tersedia pada tanggal transaksi tanpa membuat alokasi target minus pada tanggal berikutnya.

### 4.4. Goals & Sinking Fund Module

- **Deskripsi:** Modul untuk melacak tabungan dengan tujuan spesifik (contoh: Nikah, Liburan, Dana Darurat).
- **Requirement:** Pembuatan target, _progress tracker_ (visualisasi persentase), dan opsi hitungan kontribusi rutin otomatis.
- Target dapat diarsipkan dari halaman detail. Target di Arsip tetap menampilkan progres terakhir dan riwayat setoran. Setorannya tetap dihitung pada bulan pencatatan, sementara dana yang masih disisihkan kembali tersedia di kantong masing-masing. Target yang diarsipkan tidak menerima setoran baru.

#### Batas lunak setoran semua metode budgeting

- Berlaku untuk 50/30/20, Kakeibo, Zero-Based, Sinking Fund, dan FIRE Mode di Detail Target, Tambah Transaksi, dan Edit Transaksi. Setup Target opsional setelah Cash Setup tetap khusus Sinking Fund.
- Gunakan metode dan alokasi aktual `saving-investing` dari periode bulan berjalan milik profil aktif menurut kalender lokal. Nama pos di dialog mengikuti terjemahan Budget Preview untuk metode pada periode tersebut. Setoran bertanggal bulan lain atau periode tanpa alokasi ini tidak memicu dialog. Alokasi Rp0 tetap berlaku.
- Sisa budget adalah nilai terbesar antara Rp0 dan alokasi dikurangi total setoran bulan tersebut. Jumlahkan setoran dari semua target dan kantong, termasuk target yang sudah tercapai atau diarsipkan. Transfer dan pemakaian dana target tidak mengubah total setoran. Batas ini hanya berlaku saat mencatat setoran. Pengguna bebas menentukan nominal target.
- Saat mengedit, keluarkan setoran lama dari hitungan sebelum membandingkan nominal penggantinya. Hanya perubahan yang menaikkan total bulan ini hingga melampaui alokasi yang memerlukan konfirmasi. Mengurangi setoran atau mengubah catatan saja tidak memunculkan dialog.
- Jika setoran melebihi sisa budget, tampilkan sisa budget, total setoran semua target setelah disimpan, alokasi, dan selisih di atas alokasi. Setoran yang tepat menghabiskan sisa budget langsung disimpan jika valid.
- **Ubah setoran** atau menutup dialog mempertahankan isian tanpa menulis data. **Tetap simpan** memeriksa kembali saldo dan budget sebelum menyimpan satu kali. Jika metode atau angka peringatan berubah dan total masih melebihi budget, minta konfirmasi ulang. Saldo tersedia yang tidak cukup tetap memblokir setoran.

### 4.5. Gold Tracker Module (Unique Indonesian Advantage)

- **Deskripsi:** Modul khusus untuk mencatat kepemilikan dan pergerakan aset emas.
- **Requirement:**
  - Input data emas: Total gram, jenis (Antam/UBS/Perhiasan), harga beli/gram, tanggal beli, lokasi.
  - Kalkulasi otomatis: Total nilai beli, _average cost_, dan estimasi nilai sekarang (_optional_ berdasarkan harga emas terkini).
  - **Gold Goals Integration:** Menggabungkan target emas dengan tujuan spesifik (Misal: Target 20 gram untuk nikah, sisa 13 gram).
  - **Gold Price Tracking (Advanced):** Grafik tren harga emas harian dan notifikasi _alert_ jika harga naik/turun.

### 4.6. Weekly Financial Insight (Gen Z Copywriting)

- **Deskripsi:** Ringkasan dan evaluasi keuangan mingguan.
- **Requirement:**
  - Menampilkan _spending_ terbesar minggu terkait.
  - Peringatan jika pengeluaran impulsif terlalu tinggi.
  - **Tone of Voice:** Menggunakan _copywriting_ Gen Z (Contoh: _"Bestie... jajan kamu minggu ini udah kayak cicilan motor 😭"_).

### 4.7. Analytics dan stabilitas aplikasi

Fase 1 menggunakan Firebase Analytics (GA4) untuk mengukur penggunaan fitur dan Firebase Crashlytics untuk memantau crash serta error yang dapat ditangani aplikasi. Kedua layanan direncanakan untuk iOS dan Android.

#### Event produk

| Event                       | Kapan dicatat                                                                                                                           | Parameter aplikasi                                        |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `login`                     | Pengguna berhasil masuk dengan Google atau memilih lanjut sebagai tamu. Pemulihan sesi otomatis dikecualikan.                           | `method` (`google` atau `guest`)                          |
| `guest_account_linked`      | Profil tamu berhasil ditautkan ke Google untuk pertama kali. Beralih ke profil Google lain dikecualikan.                                | —                                                         |
| `quiz_started`              | Pertanyaan pertama tampil pada awal percobaan baru, termasuk saat pengguna memilih untuk mengulang kuis.                                | `quiz_version`                                            |
| `quiz_completed`            | Semua pertanyaan terjawab dan aplikasi menampilkan rekomendasi untuk percobaan itu.                                                     | `quiz_version`, `recommended_method_id`                   |
| `quiz_method_changed`       | Pengguna mengonfirmasi metode berbeda dari rekomendasi saat melanjutkan ke setup budget atau berhasil menyimpan metode dari kuis ulang. | `quiz_version`, `method_id`                               |
| `budget_setup_completed`    | Setup pertama berhasil menyimpan metode, periode, limit, dan kantong awal.                                                              | `quiz_version`, `method_id`, `accepted_recommendation`    |
| `budget_limit_updated`      | Pengguna menyimpan perubahan limit setelah setup. Pembentukan otomatis periode baru dikecualikan.                                       | —                                                         |
| `transaction_created`       | Pemasukan, pengeluaran, atau transfer baru berhasil disimpan. Satu transfer dihitung sekali.                                            | `transaction_type` (`income`, `expense`, atau `transfer`) |
| `transaction_deleted`       | Pengguna berhasil menghapus salah satu dari tiga jenis transaksi tersebut.                                                              | `transaction_type`                                        |
| `goal_created`              | Target baru berhasil disimpan.                                                                                                          | `goal_type`, `goal_cohort`                                |
| `goal_contribution_created` | Setoran target berhasil disimpan. Catat setoran hanya di event ini agar DAU transaksi tetap konsisten.                                  | `goal_type`                                               |
| `goal_completed`            | Progres target mencapai 100% untuk pertama kali. Hitung sekali meski progres sempat turun lalu kembali mencapai 100%.                   | `goal_type`, `goal_cohort`                                |
| `weekly_insight_viewed`     | Kartu Arthana Pulse dengan data pengguna terlihat pertama kali dalam satu sesi aplikasi.                                                | —                                                         |

- **Kuis** — Gunakan versi konfigurasi lokal yang aktif saat kuis dimulai sampai setup selesai atau metode kuis ulang dikonfirmasi. Ambil kode metode dari katalog Arthana. Isi `accepted_recommendation` dengan `1` jika metode akhir sesuai rekomendasi terakhir dan `0` jika berbeda. Lewati parameter ini jika rekomendasi belum tersedia.
- **Goals** — Isi `goal_type` dengan `sinking_fund` atau `gold`. Gunakan bulan pembuatan target (`YYYY-MM`) sebagai `goal_cohort` saat target dibuat dan saat tercapai.

#### Privasi dan keandalan

- Layanan bersama di `src/core/analytics/` hanya menerima parameter aplikasi pada tabel di atas. Gunakan ID analitik acak per profil lokal untuk menghitung pengguna unik. Menghubungkan atau memutuskan koneksi Google tidak mengganti identitas analitik profil lokal.
- Kecualikan nominal, saldo, gaji, nama kantong atau target, catatan, jawaban kuis, email, PIN, dan token autentikasi dari event, log, dan konteks crash. Untuk diagnosis, gunakan kode error, nama fitur, serta versi aplikasi. [Panduan ID pengguna Analytics](https://firebase.google.com/docs/analytics/userid)
- Catat perubahan data setelah transaksi SQLite atau penautan akun berhasil. Cegah pencatatan ganda saat layar dirender ulang atau operasi yang sama dicoba kembali. Pengguna tetap bisa menyimpan data lokal saat offline atau saat layanan analytics gagal.

#### Kriteria penerimaan

- Di [Analytics DebugView](https://firebase.google.com/docs/analytics/debugview), satu alur kuis hingga setup menghasilkan satu event per tahap dengan versi kuis yang sama. Kembali ke pertanyaan sebelumnya tetap dihitung sebagai satu percobaan.
- Penyimpanan yang dibatalkan atau gagal menghasilkan nol event keberhasilan. Satu setoran yang pertama kali memenuhi target menghasilkan satu `goal_contribution_created` dan satu `goal_completed`.
- Pada build uji internal, laporan crash uji muncul di Crashlytics dengan versi aplikasi dan platform yang benar. Periksa parameter event, log, dan laporan crash menggunakan data uji untuk memastikan data sensitif tersaring.

### 4.8. Akun, keamanan, dan backup data

**Deskripsi:** Arthana mendukung penggunaan tanpa akun (local-first). Login Google melalui Firebase Authentication bersifat opsional dan diperlukan untuk mengaktifkan fitur keamanan serta cadangan data ke Google Drive.

#### Hak akses fitur

| Fitur                                        | Tamu        | Akun Google terhubung                        |
| -------------------------------------------- | ----------- | -------------------------------------------- |
| Kuis, budget, transaksi, kantong, dan target | Ya, lokal   | Ya, lokal                                    |
| Kunci aplikasi dengan PIN dan biometrik      | Perlu login | Opsional, dapat diaktifkan dari Pengaturan   |
| Backup dan pemulihan Google Drive            | Perlu login | Opsional, setelah izin akses Drive diberikan |

#### Requirement

- **Akun:** Pengguna tamu memasukkan nama panggilan sebelum melanjutkan. Nama disimpan pada satu profil lokal per instalasi. Guest dan Google adalah status koneksi identitas dari profil yang sama. Pengguna dapat menautkan atau memutuskan koneksi Google dari Profil atau Pengaturan tanpa mengganti UUID, mengulang onboarding, atau kehilangan data lokal. Ikuti aturan kepemilikan dan penautan profil di [ERD](arthana-erd.md#akun-google-dan-profil-tamu).
- **Greeting dashboard:** Nama depan dapat diubah melalui sheet nama panggilan dari header utama, sticky header, atau tombol edit di halaman Profil. Pengguna dengan identitas Google terverifikasi dapat memilih nama Google lengkap di Profil dan Pengaturan serta nama depan di sapaan, tanpa menghapus nama panggilan lokal. Pilihan disimpan per profil dan kembali menggunakan nama lokal saat identitas tidak tersedia.
- **Reset pabrik** tersedia di Pengaturan bagi tamu dan pengguna Google. Pengguna harus mengetik `RESET` persis dan memilih **Hapus data**. Setelah konfirmasi, aplikasi menghapus preferensi di perangkat dan menghapus profil beserta catatan keuangannya dalam satu transaksi SQLite. Aplikasi mengakhiri sesi Google jika ada dan membuka kembali layar sambutan. Jika sign-out Google gagal setelah data lokal terhapus, tampilkan peringatan.
- **Keamanan:** Saat fitur pengunci aplikasi diimplementasikan, pemutusan koneksi Google tidak boleh melewati PIN/biometrik aktif. PIN menjadi pilihan pengunci akses aplikasi. Biometrik dapat digunakan pada perangkat yang mendukungnya; siapkan alur pemulihan akses melalui verifikasi identitas akun. Jangan menyimpan PIN mentah.
- **Backup manual:** Pengguna memilih Backup sekarang untuk membuat salinan data profil aktif di Google Drive. Cakupan mencakup profil finansial, periode dan kategori budget, kantong, transaksi, target dan setoran, serta data aset emas ketika modul tersebut tersedia.
- **Backup otomatis:** Nonaktif secara default dan dapat diaktifkan pengguna. Cadangan dilakukan secara berkala ketika izin Drive berlaku dan koneksi tersedia. Frekuensi serta strategi penjadwalan platform ditentukan saat implementasi.
- **Status cadangan:** Tampilkan waktu backup terakhir yang berhasil, kondisi belum ada cadangan, proses berjalan, dan pesan kegagalan dengan opsi mencoba lagi.
- **Pemulihan:** Setelah login dengan akun Google yang sama, pengguna dapat mengambil cadangan yang tersedia. Validasi kepemilikan, integritas, dan versi skema sebelum mengimpor; minta konfirmasi jika pemulihan menggantikan data lokal. Kegagalan tidak boleh merusak data yang sudah tersimpan.
- **Privasi:** Pisahkan izin Google Drive dari login Google. Rencanakan penyimpanan khusus aplikasi dengan `appDataFolder` dan scope `drive.appdata` ([Google Drive API](https://developers.google.com/workspace/drive/api/guides/appdata)). Lindungi data cadangan saat penyimpanan dan pemulihan; jangan sertakan PIN, token autentikasi, atau kredensial dalam backup.
- **Local-first:** Profil lokal dan workspace keuangan dipulihkan dari SQLite tanpa menunggu Firebase. Jika identitas Google tidak tersedia atau tidak cocok, data lokal tetap dapat digunakan dan fitur khusus Google dinonaktifkan hingga verifikasi berhasil. Penghapusan tautan UID memerlukan tindakan putus koneksi atau reset pabrik yang dikonfirmasi. Pembatalan sign-in sebelum penautan tidak mengubah profil lokal. Kembali dari onboarding tidak mengakhiri sesi. Jika native sign-out gagal setelah unlink, pengguna dapat mencoba lagi dari opsi putus koneksi yang sama. SQLite adalah sumber utama data keuangan. Backup adalah snapshot cadangan, bukan sinkronisasi dua arah secara real-time. Login tanpa izin Drive atau kegagalan backup tidak menghalangi pencatatan keuangan lokal.

#### Kriteria penerimaan

- Tamu dapat memakai fitur keuangan inti tanpa membuat akun; memilih fitur PIN atau backup menawarkan login Google.
- Penautan dan pemutusan koneksi akun dari Profil atau Pengaturan tidak membuat profil kedua, mengulang kuis, mereset workspace atau menghapus data lokal. Email dan avatar Google hanya ditampilkan ketika identitas native cocok dengan tautan lokal. Pengguna dapat mengaktifkan keamanan dan backup secara terpisah.
- Backup berhasil hanya ditandai setelah salinan selesai disimpan; jika offline atau izin ditolak, data SQLite tetap utuh.
- Pemulihan dengan akun yang tepat, validasi skema, dan persetujuan pengguna mengembalikan data tanpa duplikasi. Jika cadangan tidak ada atau rusak, data lokal tidak berubah.

**Status implementasi:** Mode tamu, setup SQLite per profil, pemulihan sesi, dan proteksi route telah diimplementasikan. SQLite versi 7 menggunakan satu profil lokal dan tabel relasional untuk transaksi, Goals, kontribusi, dan saldo kantong; status onboarding diturunkan dari setup lokal tanpa flag SecureStore. Kode Google Sign-In, koneksi Firebase UID langsung melalui `users.firebase_uid` di SQLite, dan SDK native tersedia. Cloud Functions dan Firestore tidak diperlukan; konfigurasi OAuth dan validasi perangkat masih diperlukan. PIN/biometrik serta operasi Drive masih tahap UI slicing. [Verifikasi manual autentikasi](../README.md#verifikasi-autentikasi).

### 4.9. Pencapaian (_Achievements_)

- **Deskripsi:** Koleksi badge untuk merayakan kebiasaan keuangan pengguna, dapat diakses dari halaman Profil baik dalam mode tamu maupun akun Google.
- **Requirement:** Tampilkan jumlah badge yang diperoleh, badge yang sudah didapat dan yang belum, serta syarat setiap pencapaian. Badge diberikan berdasarkan aktivitas profil dan tidak membutuhkan login. Koleksi ditampilkan dalam grid responsif dengan ilustrasi badge 3D clay yang senada dengan maskot Arthana. Badge terkunci ditampilkan redup dengan indikator gembok.
- **Contoh milestone:** Menyelesaikan budget pertama, mencatat transaksi pertama, membuat target tabungan pertama, mencatat transaksi di tujuh hari berbeda, mencapai satu target tabungan, dan menyiapkan budget bulan berikutnya. Katalog dan ambang pencapaian masih dapat disesuaikan.
- **Status implementasi:** UI slicing menggunakan data contoh. Evaluasi pencapaian, penyimpanan badge per profil, dan fase rilis masih akan ditentukan. Pencapaian ini tidak memberikan poin atau hadiah finansial.

## 5. UI/UX & Screen Architecture

Aplikasi akan mengadopsi prinsip desain _Mobile-first_, _Clean_, _Aesthetic_, dan wajib mendukung **Dark Mode**.

- **Onboarding Flow:** Welcome -> Google login opsional / lanjut tanpa akun -> Interactive Paged Quiz -> Recommendation Reveal (Badge Selebrasi) -> Auto-Budget Preview.
  - **Welcome:** Action ikon globe membuka dropdown ringkas untuk memilih dan langsung menyimpan bahasa aplikasi, menggunakan preferensi yang sama dengan Settings tanpa memerlukan profil.
- **Main Navigation (Bottom Tabs):**
  1. **Dashboard:** Ringkasan _budget_, sisa limit, dan akses cepat.
  2. **Transactions:** Riwayat kas lengkap dengan filter.
  3. **Goals:** Deretan kartu visualisasi _sinking funds_.
  4. **Gold Vault:** Pemantauan harga emas dan inventaris aset emas pengguna.
- **Data Entry (Modal Bottom Sheets):** Input transaksi, tambah emas, dan buat _goal_ baru menggunakan _bottom sheet_ agar _frictionless_.
- **Profile:** Halaman terpisah untuk identitas pengguna, Financial Profile dan maskot, ubah metode budgeting, ulangi kuis, koleksi pencapaian, serta penautan dan keluar dari akun Google. Diakses melalui avatar/badge pada Dashboard atau shortcut di bagian atas Settings.
- **Settings:** Halaman terpisah untuk konfigurasi budget, preferensi, keamanan, backup, informasi aplikasi, dan pengaturan awal; dibuka melalui ikon gear pada Dashboard. Tamu diarahkan ke login untuk fitur yang membutuhkan akun; pengguna terhubung dapat membuka halaman kunci aplikasi dan Backup data (Google Drive, status cadangan, backup manual/otomatis, dan pemulihan).
  - **Bahasa aplikasi:** Ikuti sistem (default), Bahasa Indonesia, atau English. Pengguna dapat melihat preview dan menerapkan pilihan untuk menyimpannya secara lokal. Mode sistem mengikuti bahasa perangkat saat aplikasi dibuka atau kembali aktif, dengan fallback Bahasa Indonesia bila bahasa sistem tidak didukung.
  - **Tema aplikasi:** Ikuti sistem (default), Terang, atau Gelap. Tema langsung berubah untuk pratinjau; pilihan disimpan secara lokal setelah konfirmasi. Jika pemilih ditutup tanpa konfirmasi, kembalikan tema yang tersimpan. Mode sistem mengikuti perubahan tema perangkat secara otomatis.
  - **Pola beranda** menyediakan Kontur organik (bawaan), Gelombang, Geometris, Gradasi lembut, Doodle finansial, dan Polos. Pratinjau di pemilih memakai contoh nominal dan warna persona aktif. Pilihan hanya disimpan saat pengguna memilih **Terapkan**. Pola berlaku untuk header utama di mode terang dan gelap, sementara header yang muncul saat menggulir tetap polos.
- **Insights:** Evaluasi mingguan melalui Arthana Pulse di Dashboard.

## 6. Release Roadmap

### Phase 1 — Core Personal Finance

- **Akun, keamanan & backup:** Login Google opsional, penautan profil tamu, PIN/biometrik, dan backup/pemulihan Google Drive.
- **Budgeting Method Recommendation Engine (_Arthana Quiz_):** Kuis interaktif saat _onboarding_ untuk menentukan persona finansial dan metode _budgeting_ yang paling sesuai.
- **Auto-Budget Setup (_Arthana Smart Templates_):** Pembuatan kategori dan proporsi limit otomatis berdasarkan hasil kuis dan pemasukan bulanan.
- **Core Cashflow Tracker & Impulse Detector (_Arthana Flow_):** Pencatatan pemasukan, pengeluaran, transfer, serta penanda transaksi impulsif.
- **Goals & Sinking Funds (_Arthana Goals_):** Pelacakan tabungan berbasis tujuan spesifik lengkap dengan _progress tracker_.
- **Weekly Financial Insight (_Arthana Pulse_):** Ringkasan evaluasi mingguan dengan _copywriting_ Gen Z yang santai dan relevan.
- **Analytics dan stabilitas aplikasi** — Integrasi Firebase Analytics (GA4) dan Firebase Crashlytics untuk mengukur KPI Fase 1 dan memantau kualitas setiap rilis.

### Phase 2 — Asset & Wealth Expansion

- **Gold Tracker (_Arthana Vault_):** Pelacak kepemilikan emas fisik/digital, kalkulasi total gram & _average cost_, grafik harga emas harian, serta integrasi ke **Gold Goals**.
- **Analytics lanjutan** — Perluas pengukuran target ke Gold Goals. Pertimbangkan ekspor ke [BigQuery](https://firebase.google.com/docs/projects/bigquery-export) bila tim memerlukan analisis lintas periode dengan SQL.

## 7. Future Enhancements (V2)

- Integrasi baca mutasi rekening otomatis (Open Banking API).
- Fitur _gamification_ tingkat lanjut (mendapatkan _points/rewards_ jika berhasil menahan pengeluaran impulsif).
