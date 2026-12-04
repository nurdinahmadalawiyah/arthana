# Product Requirements Document (PRD)
**Project Name:** Gen Z Financial Planner App (Nama Sementara)
**Document Status:** Draft / Ideation
**Target Platform:** Mobile App (iOS & Android)

## 1. Product Overview
Aplikasi *financial planner* mobile-first yang dirancang khusus untuk Gen Z dan milenial. Menggabungkan pendekatan psikologi keuangan melalui *Budgeting Method Recommendation Engine*, manajemen *cashflow* yang *frictionless*, serta fitur lokalisasi unik berupa *Gold Tracker*. Aplikasi ini menggunakan pendekatan komunikasi (*copywriting*) gaya Gen Z yang kasual, *relatable*, dan tidak kaku (membunuh kesan "*spreadsheet vibes*").

## 2. Target Audience
* **Demografi:** Gen Z dan Milenial muda (usia 18 - 30 tahun).
* **Karakteristik:** Baru mulai berpenghasilan, sering merasa kesulitan menabung karena gaya hidup (pengeluaran impulsif), butuh bimbingan finansial yang tidak menggurui, dan menyukai UI yang estetis serta *dark mode*.
* **Pain Points:** 
  * Bingung mulai *budgeting* dari mana ("*blank state hell*").
  * Aplikasi keuangan tradisional terasa mengintimidasi dan membosankan.
  * Kesulitan melacak aset emas fisik/digital yang populer di Indonesia.

## 3. Key Objectives & Success Metrics
* **Objective:** Meningkatkan retensi pengguna dalam mencatat keuangan harian dengan memberikan *setup* otomatis dan *feedback* yang menghibur.
* **Success Metrics (KPIs):**
  * *Completion rate* pada Onboarding Quiz.
  * *Daily Active Users* (DAU) untuk pencatatan transaksi harian.
  * *Goal completion rate* pada fitur *Sinking Funds* dan *Gold Goals*.

## 4. Core Features & Requirements

### 4.1. Budgeting Method Recommendation Engine (Signature Feature)
* **Deskripsi:** Kuis interaktif saat *onboarding* untuk menentukan profil keuangan pengguna.
* **Input (Quiz):** Gaya *spending*, tingkat impulsivitas, tujuan finansial utama, dan tingkat kenyamanan *budgeting*.
* **Output:** Rekomendasi metode *budgeting* yang paling cocok.
* **Supported Methods (Financial Profile Badge):**
  1. Okane Kakeibo (The Zen Accountant)
  2. 50/30/20 Rule (The Balanced Harmonist)
  3. Zero-Based Budgeting (The Money Architect)
  4. Sinking Fund Strategy (The Goal Crusher)
  5. FIRE Mode - Advanced (The Freedom Fighter)

### 4.2. Auto Budget Setup (Smart Templates)
* **Deskripsi:** Pembuatan kategori dan limit otomatis setelah kuis selesai.
* **Requirement:**
  * Sistem men-generate **kategori budget** berdasarkan metode yang terpilih dan mengatur proporsi limit sesuai persentase metode tersebut terhadap *income* pengguna. Mencegah *blank state*.
  * **Daftar Kategori & Persentase Default per Profil Finansial:**
    1. **50/30/20 Rule (*The Balanced Harmonist*):** Kantong Kebutuhan (`50%`, *spending*), Kantong Gaya Hidup (`30%`, *spending*), Kantong Nabung & Masa Depan (`20%`, *saving/investing*).
    2. **Okane Kakeibo (*The Zen Accountant* — *editable*):** Kantong Needs · Pokok (`50%`, *spending*), Kantong Wants · Keinginan (`25%`, *spending*), Kantong Culture & Tabungan (`25%`, *saving/culture*).
    3. **Zero-Based Budgeting (*The Money Architect* — *editable*):** Kantong Tagihan & Kebutuhan (`55%`, *spending*), Kantong Pengeluaran Harian (`25%`, *spending*), Kantong Tabungan & Tujuan (`20%`, *saving/goals*).
    4. **Sinking Fund Strategy (*The Goal Crusher* — *editable*):** Kantong Kebutuhan Rutin (`55%`, *spending*), Kantong Target Utama (`30%`, *saving/sinking fund*), Kantong Gaya Hidup (`15%`, *spending*).
    5. **FIRE Mode (*The Freedom Fighter*):** Kantong Investasi & Kebebasan (`70%`, *investing*), Kantong Kebutuhan Pokok (`20%`, *spending*), Kantong Gaya Hidup (`10%`, *spending*).
  * **Model Kantong Hybrid (Kategori Budget + Label Sumber Dana):** Setiap **Kantong (*Pocket*)** berbasis **Kategori Budget** di atas agar pembagian persentase profil dan limit harian tetap akurat, serta dilengkapi **label sumber dana opsional** (contoh: `BRI`, `GoPay`, `Cash`, `Bibit`) untuk menandai tempat uang tersebut disimpan.

### 4.3. Core Budget Tracker
* **Deskripsi:** Fitur *survival* dasar untuk pencatatan *cashflow*.
* **Requirement:**
  * Input pemasukan dan pengeluaran.
  * Kategori pengeluaran *customizable*.
  * Dashboard visual untuk ringkasan sisa limit harian/mingguan/bulanan.
  * **Aturan Perhitungan Limit Universal (5 Profil Finansial):**
    * Limit aman harian dan mingguan harus dihitung **hanya dari sisa kantong pengeluaran (*spending pockets*)** dibagi sisa hari pada siklus bulan berjalan, **tidak termasuk** porsi tabungan, *sinking fund*, atau investasi yang sudah disisihkan (misal: pada *50/30/20* dihitung dari 50% Needs + 30% Wants; pada *Kakeibo* dari 50% Needs + 25% Wants; pada *Zero-Based* dari 55% Tagihan + 25% Harian; pada *Sinking Fund* dari 55% Rutin + 15% Gaya Hidup; dan pada *FIRE Mode* hanya dari 20% Pokok + 10% Gaya Hidup agar porsi investasi 70% tetap terkunci).
  * **Pengeluaran Impulsif (*Smart Auto-Flag + Manual Override*):**
    * Terdapat *toggle* "Pengeluaran Impulsif" pada form input transaksi yang bisa dinyalakan/dimatikan secara manual oleh pengguna.
    * **Deteksi Otomatis (*Over-Limit*):** Saat pengguna mencatat pengeluaran dan transaksi tersebut melewati **sisa limit harian** atau **sisa limit kategori terkait** (limit habis/minus), *toggle* otomatis aktif (*auto-ON*) sebagai pengingat, namun pengguna tetap dapat mematikannya jika transaksi tersebut merupakan kebutuhan mendesak.

### 4.4. Goals & Sinking Fund Module
* **Deskripsi:** Modul untuk melacak tabungan dengan tujuan spesifik (contoh: Nikah, Liburan, Dana Darurat).
* **Requirement:** Pembuatan target, *progress tracker* (visualisasi persentase), dan opsi hitungan kontribusi rutin otomatis.

### 4.5. Gold Tracker Module (Unique Indonesian Advantage)
* **Deskripsi:** Modul khusus untuk mencatat kepemilikan dan pergerakan aset emas.
* **Requirement:**
  * Input data emas: Total gram, jenis (Antam/UBS/Perhiasan), harga beli/gram, tanggal beli, lokasi.
  * Kalkulasi otomatis: Total nilai beli, *average cost*, dan estimasi nilai sekarang (*optional* berdasarkan harga emas terkini).
  * **Gold Goals Integration:** Menggabungkan target emas dengan tujuan spesifik (Misal: Target 20 gram untuk nikah, sisa 13 gram).
  * **Gold Price Tracking (Advanced):** Grafik tren harga emas harian dan notifikasi *alert* jika harga naik/turun.

### 4.6. Weekly Financial Insight (Gen Z Copywriting)
* **Deskripsi:** Ringkasan dan evaluasi keuangan mingguan.
* **Requirement:**
  * Menampilkan *spending* terbesar minggu terkait.
  * Peringatan jika pengeluaran impulsif terlalu tinggi.
  * **Tone of Voice:** Menggunakan *copywriting* Gen Z (Contoh: *"Bestie... jajan kamu minggu ini udah kayak cicilan motor 😭"*).

## 5. UI/UX & Screen Architecture

Aplikasi akan mengadopsi prinsip desain *Mobile-first*, *Clean*, *Aesthetic*, dan wajib mendukung **Dark Mode**.

* **Onboarding Flow:** Auth Screen -> Interactive Paged Quiz -> Recommendation Reveal (Badge Selebrasi) -> Auto-Budget Preview.
* **Main Navigation (Bottom Tabs):**
  1. **Dashboard:** Ringkasan *budget*, sisa limit, dan akses cepat.
  2. **Transactions:** Riwayat kas lengkap dengan filter.
  3. **Goals:** Deretan kartu visualisasi *sinking funds*.
  4. **Gold Vault:** Pemantauan harga emas dan inventaris aset emas pengguna.
* **Data Entry (Modal Bottom Sheets):** Input transaksi, tambah emas, dan buat *goal* baru menggunakan *bottom sheet* agar *frictionless*.
* **Profile & Insights:** Ruang penyimpanan *Badge* profil, evaluasi mingguan, dan pengaturan.

## 6. Future Enhancements (V2)
* Integrasi baca mutasi rekening otomatis (Open Banking API).
* Fitur *gamification* tingkat lanjut (mendapatkan *points/rewards* jika berhasil menahan pengeluaran impulsif).
