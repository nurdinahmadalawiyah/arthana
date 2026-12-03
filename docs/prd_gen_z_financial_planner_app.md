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
  * Sistem men-generate **kategori budget** berdasarkan metode yang terpilih dan mengatur proporsi limit sesuai persentase metode tersebut terhadap *income* pengguna (misal *50/30/20*: *Essential Needs*, *Lifestyle & Wants*, *Saving & Investing*). Mencegah *blank state*.
  * **Model Kantong Berbasis Sumber Dana (Model B):** Setiap **Kantong (*Pocket*)** merepresentasikan sumber dana / tempat penyimpanan uang pengguna (contoh: `BRI`, `GoPay`, `Cash`, `Bibit`) yang dipetakan ke salah satu **Kategori Budget** (*Essential Needs*, *Lifestyle & Wants*, *Saving & Investing*, dll.) agar pengguna tahu persis lokasi dana sekaligus tetap terhubung ke aturan alokasi profil finansialnya.

### 4.3. Core Budget Tracker
* **Deskripsi:** Fitur *survival* dasar untuk pencatatan *cashflow*.
* **Requirement:**
  * Input pemasukan dan pengeluaran.
  * Kategori pengeluaran *customizable*.
  * Dashboard visual untuk ringkasan sisa limit harian/mingguan/bulanan.
  * **Aturan Perhitungan Limit Universal (5 Profil Finansial):**
    * Limit aman harian dan mingguan harus dihitung **hanya dari sisa kantong pengeluaran (*spending pockets*)** dibagi sisa hari pada siklus bulan berjalan, **tidak termasuk** porsi tabungan, *sinking fund*, atau investasi yang sudah disisihkan (misal: pada *50/30/20* dihitung dari 50% Needs + 30% Wants; pada *Kakeibo* dari 50% Needs + 25% Wants; pada *Zero-Based* dari 55% Tagihan + 25% Harian; pada *Sinking Fund* dari 55% Rutin + 15% Gaya Hidup; dan pada *FIRE Mode* hanya dari 20% Pokok + 10% Gaya Hidup agar porsi investasi 70% tetap terkunci).
  * *Toggle* khusus untuk menandai "Pengeluaran Impulsif".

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
