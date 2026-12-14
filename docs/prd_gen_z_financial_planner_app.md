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
- **Success Metrics (KPIs):**
  - _Completion rate_ pada Onboarding Quiz.
  - _Daily Active Users_ (DAU) untuk pencatatan transaksi harian.
  - _Goal completion rate_ pada fitur _Sinking Funds_ dan _Gold Goals_.

## 4. Core Features & Requirements

### 4.1. Budgeting Method Recommendation Engine (Signature Feature)

- **Deskripsi:** Kuis interaktif saat _onboarding_ untuk menentukan profil keuangan pengguna.
- **Input (Quiz):** Gaya _spending_, tingkat impulsivitas, tujuan finansial utama, dan tingkat kenyamanan _budgeting_.
- **Output:** Rekomendasi metode _budgeting_ yang paling cocok.
- **Supported Methods (Financial Profile Badge):**
  1. Okane Kakeibo (The Zen Accountant)
  2. 50/30/20 Rule (The Balanced Harmonist)
  3. Zero-Based Budgeting (The Money Architect)
  4. Sinking Fund Strategy (The Goal Crusher)
  5. FIRE Mode - Advanced (The Freedom Fighter)

### 4.2. Auto Budget Setup (Smart Templates)

- **Deskripsi:** Pembuatan kategori dan limit otomatis setelah kuis selesai.
- **Requirement:**
  - Sistem men-generate **kategori budget** berdasarkan metode yang terpilih dan mengatur proporsi limit sesuai persentase metode tersebut terhadap _income_ pengguna. Mencegah _blank state_.
  - **Daftar Kategori & Persentase Default per Profil Finansial:**
    1. **50/30/20 Rule (_The Balanced Harmonist_):** Kebutuhan (`50%`, _spending_), Gaya Hidup (`30%`, _spending_), Nabung & Masa Depan (`20%`, _saving/investing_).
    2. **Okane Kakeibo (_The Zen Accountant_ — _editable_):** Needs · Pokok (`50%`, _spending_), Wants · Keinginan (`25%`, _spending_), Culture & Tabungan (`25%`, _saving/culture_).
    3. **Zero-Based Budgeting (_The Money Architect_ — _editable_):** Tagihan & Kebutuhan (`55%`, _spending_), Pengeluaran Harian (`25%`, _spending_), Tabungan & Tujuan (`20%`, _saving/goals_).
    4. **Sinking Fund Strategy (_The Goal Crusher_ — _editable_):** Kebutuhan Rutin (`55%`, _spending_), Target Utama (`30%`, _saving/sinking fund_), Gaya Hidup (`15%`, _spending_).
    5. **FIRE Mode (_The Freedom Fighter_):** Investasi & Kebebasan (`70%`, _investing_), Kebutuhan Pokok (`20%`, _spending_), Gaya Hidup (`10%`, _spending_).
  - **Kategori budget** menentukan tujuan alokasi dan limit. **Kantong (_Pocket_)** menunjukkan tempat uang disimpan, misalnya Cash, GoPay, atau rekening BRI. Satu kantong dapat digunakan untuk beberapa kategori, dan satu kategori dapat digunakan di beberapa kantong.

### 4.3. Core Budget Tracker

- **Deskripsi:** Fitur _survival_ dasar untuk pencatatan _cashflow_.
- **Requirement:**
  - Saat mencatat pemasukan, pengguna memilih kantong tujuan. Saat mencatat pengeluaran, pengguna memilih satu kantong sumber dana dan satu kategori budget. Pengeluaran mengurangi saldo kantong dan sisa limit kategori yang dipilih. Contohnya, pembayaran transport dari GoPay mengurangi saldo GoPay dan limit Kebutuhan, sedangkan pembelian kopi dari GoPay mengurangi saldo GoPay dan limit Gaya Hidup.
  - Kategori pengeluaran _customizable_.
  - Dashboard visual untuk ringkasan sisa limit harian/mingguan/bulanan.
  - **Aturan Perhitungan Limit Universal (5 Profil Finansial):**
    - Limit aman harian menggunakan total **sisa anggaran kategori pengeluaran (_spending_)** dibagi sisa hari pada siklus bulan berjalan. Limit mingguan menggunakan dasar anggaran yang sama. Porsi tabungan, _sinking fund_, dan investasi yang sudah disisihkan dikecualikan. Pada metode _50/30/20_, perhitungan memakai sisa anggaran Kebutuhan dan Gaya Hidup. Pada _Kakeibo_, perhitungan memakai Needs · Pokok dan Wants · Keinginan. Pada _Zero-Based Budgeting_, perhitungan memakai Tagihan & Kebutuhan dan Pengeluaran Harian. Pada _Sinking Fund Strategy_, perhitungan memakai Kebutuhan Rutin dan Gaya Hidup. Pada _FIRE Mode_, perhitungan memakai Kebutuhan Pokok dan Gaya Hidup.
  - **Pengeluaran Impulsif (_Smart Auto-Flag + Manual Override_):**
    - Terdapat _toggle_ "Pengeluaran Impulsif" pada form input transaksi yang bisa dinyalakan/dimatikan secara manual oleh pengguna.
    - **Deteksi Otomatis (_Over-Limit_):** Saat pengguna mencatat pengeluaran dan transaksi tersebut melewati **sisa limit harian** atau **sisa limit kategori terkait** (limit habis/minus), _toggle_ otomatis aktif (_auto-ON_) sebagai pengingat, namun pengguna tetap dapat mematikannya jika transaksi tersebut merupakan kebutuhan mendesak.
  - **Peringatan Dana Tabungan.** Jika kantong sumber dana memiliki dana yang sudah disisihkan untuk tabungan, tampilkan peringatan sebelum menyimpan pengeluaran yang nominalnya melebihi saldo kantong setelah dikurangi dana tabungan tersebut. Pengguna bisa mengubah transaksi atau tetap menyimpannya.
    - Misalnya, jika saldo BRI Rp1.000.000 dan Rp400.000 sudah disisihkan untuk tabungan, pengeluaran Rp700.000 dari BRI memicu peringatan karena akan memakai Rp100.000 dari dana tabungan.

### 4.4. Goals & Sinking Fund Module

- **Deskripsi:** Modul untuk melacak tabungan dengan tujuan spesifik (contoh: Nikah, Liburan, Dana Darurat).
- **Requirement:** Pembuatan target, _progress tracker_ (visualisasi persentase), dan opsi hitungan kontribusi rutin otomatis.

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

## 5. UI/UX & Screen Architecture

Aplikasi akan mengadopsi prinsip desain _Mobile-first_, _Clean_, _Aesthetic_, dan wajib mendukung **Dark Mode**.

- **Onboarding Flow:** Auth Screen -> Interactive Paged Quiz -> Recommendation Reveal (Badge Selebrasi) -> Auto-Budget Preview.
- **Main Navigation (Bottom Tabs):**
  1. **Dashboard:** Ringkasan _budget_, sisa limit, dan akses cepat.
  2. **Transactions:** Riwayat kas lengkap dengan filter.
  3. **Goals:** Deretan kartu visualisasi _sinking funds_.
  4. **Gold Vault:** Pemantauan harga emas dan inventaris aset emas pengguna.
- **Data Entry (Modal Bottom Sheets):** Input transaksi, tambah emas, dan buat _goal_ baru menggunakan _bottom sheet_ agar _frictionless_.
- **Profile & Insights:** Ruang penyimpanan _Badge_ profil, evaluasi mingguan, dan pengaturan.

## 6. Release Roadmap

### Phase 1 — Core Personal Finance

- **Budgeting Method Recommendation Engine (_Arthana Quiz_):** Kuis interaktif saat _onboarding_ untuk menentukan persona finansial dan metode _budgeting_ yang paling sesuai.
- **Auto-Budget Setup (_Arthana Smart Templates_):** Pembuatan kategori dan proporsi limit otomatis berdasarkan hasil kuis dan pemasukan bulanan.
- **Core Cashflow Tracker & Impulse Detector (_Arthana Flow_):** Pencatatan pemasukan, pengeluaran, transfer, serta penanda transaksi impulsif.
- **Goals & Sinking Funds (_Arthana Goals_):** Pelacakan tabungan berbasis tujuan spesifik lengkap dengan _progress tracker_.
- **Weekly Financial Insight (_Arthana Pulse_):** Ringkasan evaluasi mingguan dengan _copywriting_ Gen Z yang santai dan relevan.

### Phase 2 — Asset & Wealth Expansion

- **Gold Tracker (_Arthana Vault_):** Pelacak kepemilikan emas fisik/digital, kalkulasi total gram & _average cost_, grafik harga emas harian, serta integrasi ke **Gold Goals**.

## 7. Future Enhancements (V2)

- Integrasi baca mutasi rekening otomatis (Open Banking API).
- Fitur _gamification_ tingkat lanjut (mendapatkan _points/rewards_ jika berhasil menahan pengeluaran impulsif).
