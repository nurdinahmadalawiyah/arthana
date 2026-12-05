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
    1. **50/30/20 Rule (_The Balanced Harmonist_):** Kantong Kebutuhan (`50%`, _spending_), Kantong Gaya Hidup (`30%`, _spending_), Kantong Nabung & Masa Depan (`20%`, _saving/investing_).
    2. **Okane Kakeibo (_The Zen Accountant_ — _editable_):** Kantong Needs · Pokok (`50%`, _spending_), Kantong Wants · Keinginan (`25%`, _spending_), Kantong Culture & Tabungan (`25%`, _saving/culture_).
    3. **Zero-Based Budgeting (_The Money Architect_ — _editable_):** Kantong Tagihan & Kebutuhan (`55%`, _spending_), Kantong Pengeluaran Harian (`25%`, _spending_), Kantong Tabungan & Tujuan (`20%`, _saving/goals_).
    4. **Sinking Fund Strategy (_The Goal Crusher_ — _editable_):** Kantong Kebutuhan Rutin (`55%`, _spending_), Kantong Target Utama (`30%`, _saving/sinking fund_), Kantong Gaya Hidup (`15%`, _spending_).
    5. **FIRE Mode (_The Freedom Fighter_):** Kantong Investasi & Kebebasan (`70%`, _investing_), Kantong Kebutuhan Pokok (`20%`, _spending_), Kantong Gaya Hidup (`10%`, _spending_).
  - **Model Kantong Hybrid (Kategori Budget + Label Sumber Dana):** Setiap **Kantong (_Pocket_)** berbasis **Kategori Budget** di atas agar pembagian persentase profil dan limit harian tetap akurat, serta dilengkapi **label sumber dana opsional** (contoh: `BRI`, `GoPay`, `Cash`, `Bibit`) untuk menandai tempat uang tersebut disimpan.

### 4.3. Core Budget Tracker

- **Deskripsi:** Fitur _survival_ dasar untuk pencatatan _cashflow_.
- **Requirement:**
  - Input pemasukan dan pengeluaran.
  - Kategori pengeluaran _customizable_.
  - Dashboard visual untuk ringkasan sisa limit harian/mingguan/bulanan.
  - **Aturan Perhitungan Limit Universal (5 Profil Finansial):**
    - Limit aman harian dan mingguan harus dihitung **hanya dari sisa kantong pengeluaran (_spending pockets_)** dibagi sisa hari pada siklus bulan berjalan, **tidak termasuk** porsi tabungan, _sinking fund_, atau investasi yang sudah disisihkan (misal: pada _50/30/20_ dihitung dari 50% Needs + 30% Wants; pada _Kakeibo_ dari 50% Needs + 25% Wants; pada _Zero-Based_ dari 55% Tagihan + 25% Harian; pada _Sinking Fund_ dari 55% Rutin + 15% Gaya Hidup; dan pada _FIRE Mode_ hanya dari 20% Pokok + 10% Gaya Hidup agar porsi investasi 70% tetap terkunci).
  - **Pengeluaran Impulsif (_Smart Auto-Flag + Manual Override_):**
    - Terdapat _toggle_ "Pengeluaran Impulsif" pada form input transaksi yang bisa dinyalakan/dimatikan secara manual oleh pengguna.
    - **Deteksi Otomatis (_Over-Limit_):** Saat pengguna mencatat pengeluaran dan transaksi tersebut melewati **sisa limit harian** atau **sisa limit kategori terkait** (limit habis/minus), _toggle_ otomatis aktif (_auto-ON_) sebagai pengingat, namun pengguna tetap dapat mematikannya jika transaksi tersebut merupakan kebutuhan mendesak.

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

## 6. Future Enhancements (V2)

- Integrasi baca mutasi rekening otomatis (Open Banking API).
- Fitur _gamification_ tingkat lanjut (mendapatkan _points/rewards_ jika berhasil menahan pengeluaran impulsif).
