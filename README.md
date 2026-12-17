# 🪙 Arthana — Smart Budget & Gold Planner

> _"Budgeting Sesuai Persona Kamu — Kenali Gaya Cuanmu, Rancang Masa Depanmu."_

**Arthana** (_Artha_ + _Persona_) adalah aplikasi _financial planner_ mobile-first (iOS & Android) yang dirancang khusus untuk Gen Z dan Milenial muda. Arthana menggabungkan psikologi keuangan melalui **Budgeting Method Recommendation Engine**, pencatatan _cashflow_ yang _frictionless_, serta fitur lokalisasi unik berupa pelacak investasi emas (**Arthana Vault**) dengan pendekatan komunikasi Gen Z yang kasual, _relatable_, dan jauh dari kesan kaku (_no spreadsheet vibes_).

## ✨ Fitur Utama

### Phase 1 — Core Personal Finance

#### 🔐 Login Google dan mode tamu

Arthana akan menggunakan **Firebase Authentication** untuk login dengan akun Google. Login Google bersifat opsional: pengguna cukup mengisi nama panggilan untuk mengikuti kuis, mengatur budget, dan mencatat keuangan sebagai tamu dengan profil lokal di perangkat. Akun Google diperlukan saat pengguna ingin mengaktifkan fitur keamanan aplikasi atau backup Google Drive.

Saat tamu menautkan akun Google yang belum terdaftar di Arthana, aplikasi mempertahankan profil, anggaran, transaksi, dan target tabungannya. Jika akun Google sudah terhubung ke profil lain, data tamu tetap tersimpan terpisah di perangkat. [Detail alur akun di ERD](docs/arthana-erd.md#akun-google-dan-profil-tamu)

SQLite versi 2 menyimpan profil lokal, setup budget, kantong, subkategori, transaksi, dan Goals per profil. Mode tamu, pemulihan sesi, dan proteksi route sudah terintegrasi dalam kode aplikasi. [Verifikasi manual autentikasi](docs/arthana-auth-verification.md)

#### 🔒 Keamanan aplikasi dan backup Google Drive

- **Kunci aplikasi:** Pengguna yang telah menautkan akun Google dapat memilih untuk mengaktifkan PIN dan autentikasi biometrik pada perangkat yang mendukungnya.
- **Backup & restore:** Cadangkan data profil finansial dari SQLite ke Google Drive milik pengguna, secara manual atau otomatis (opsional). Pemulihan cadangan dilakukan dari aplikasi setelah login dengan akun Google yang sama dan konfirmasi pengguna.
- **Local-first:** Budget, kantong, transaksi, dan target tetap tersimpan di perangkat serta dapat dikelola tanpa internet. Login tidak otomatis memberikan izin akses Drive atau memulai backup; backup bukan sinkronisasi real-time antardevice.
- **Profil:** Dibuka melalui avatar/badge persona di Dashboard atau shortcut di Pengaturan. Memuat identitas pengguna, Financial Profile, penggantian metode budgeting, ulang kuis, koleksi pencapaian, serta opsi masuk atau keluar dari akun Google.
- **Pencapaian (_Achievements_):** Grid responsif dengan ilustrasi badge 3D clay yang senada dengan maskot Arthana untuk aktivitas budgeting seperti transaksi pertama dan target tabungan tercapai. Bisa diakses tanpa login. Saat ini halaman menggunakan data contoh; aturan unlock dan penyimpanan badge belum diimplementasikan. Fase rilis belum ditetapkan.
- **Pengaturan:** Dibuka melalui ikon gear di Dashboard. Menu Keamanan & backup mengarahkan tamu ke layar login dan menampilkan akses PIN serta halaman backup untuk akun yang terhubung. Pengaturan juga memuat budget, preferensi dan informasi aplikasi.

**Status saat ini:** Mode tamu menggunakan SQLite sungguhan. Integrasi Google/Firebase Auth, SDK native, dan pemetaan UID ke profil lokal di SQLite sudah tersedia tanpa Cloud Functions atau Firestore. Konfigurasi OAuth dan pengujian perangkat masih diperlukan. PIN/biometrik serta backup/restore Drive belum fungsional. [Spesifikasi di PRD](docs/arthana-prd.md#48-akun-keamanan-dan-backup-data)

#### 1. 🧠 Budgeting Method Recommendation Engine (_Arthana Quiz_)

Kuis interaktif saat _onboarding_ untuk menganalisis gaya _spending_, tingkat impulsivitas, tujuan finansial pengguna guna merekomendasikan metode _budgeting_ paling tepat lengkap dengan **Financial Profile Badge**:

- **Okane Kakeibo** — _The Zen Accountant_

- **50/30/20 Rule** — _The Balanced Harmonist_

- **Zero-Based Budgeting** — _The Money Architect_

- **Sinking Fund Strategy** — _The Goal Crusher_

- **FIRE Mode (Advanced)** — _The Freedom Fighter_

### 2. ⚡ Auto-Budget Setup (_Smart Templates_)

Menghilangkan _"blank state hell"_. Begitu kuis selesai, sistem secara otomatis membuatkan kategori dan proporsi limit pengeluaran berdasarkan metode terpilih dan pemasukan bulanan pengguna.

### 3. 💸 Core Cashflow Tracker & Impulse Detector

- Pencatatan pemasukan, pengeluaran, dan transfer di halaman Tambah Transaksi.

- Dashboard visual untuk memantau sisa limit harian, mingguan, dan bulanan.

- **Toggle "Pengeluaran Impulsif"**: Menandai transaksi impulsif untuk bahan evaluasi perilaku finansial.

### 4. 🎯 Goals & Sinking Funds

Pelacakan tabungan berbasis tujuan spesifik (Dana Darurat, Liburan, Nikah, dll.) lengkap dengan _progress tracker_ visual dan perhitungan kontribusi rutin otomatis.

#### 5. 💬 Weekly Financial Insight (_Arthana Pulse_)

Ringkasan evaluasi mingguan dengan _copywriting_ bergaya Gen Z yang santai dan tidak menghakimi (contoh: _"Bestie... jajan kamu minggu ini udah kayak cicilan motor 😭"_).

#### 📊 Analytics dan stabilitas aplikasi

Untuk Fase 1, Arthana akan memakai **Firebase Analytics (GA4)** untuk mengukur berapa banyak pengguna yang menyelesaikan kuis, menerapkan budget, kembali mencatat transaksi, dan mencapai target tabungan. **Firebase Crashlytics** akan membantu tim menelusuri crash dan error per versi aplikasi.

SQLite tetap menjadi sumber utama data keuangan; salinan cadangan ke Google Drive bersifat opsional dan terpisah dari analytics. Misalnya, setelah pengguna menyimpan pengeluaran, Arthana cukup mengirim event `transaction_created` dengan `transaction_type=expense`, tanpa mengirim nominal, saldo, atau catatan transaksi ke layanan analytics. [Definisi KPI, event, dan batas data di PRD](docs/arthana-prd.md#47-analytics-dan-stabilitas-aplikasi)

### Phase 2 — Asset & Wealth Expansion

#### 6. 🧈 Gold Tracker (_Arthana Vault_)

Fitur lokalisasi unik untuk mencatat kepemilikan aset emas fisik maupun digital (Antam, UBS, Perhiasan):

- Kalkulasi otomatis total gram, _average cost_, dan estimasi nilai portofolio terkini.

- **Gold Goals Integration**: Menghubungkan target gram emas dengan tujuan spesifik (misal: _Target 20g untuk Nikah, sisa 13g_).

- Grafik tren harga emas harian & notifikasi _alert_.

### 6. 💬 Weekly Financial Insight (_Arthana Pulse_)

Ringkasan evaluasi mingguan dengan _copywriting_ bergaya Gen Z yang santai dan tidak menghakimi (contoh: _"Bestie... jajan kamu minggu ini udah kayak cicilan motor 😭"_).

## 🛠️ Tech Stack

- **Framework & Navigation:** React Native with [Expo](https://expo.dev/) & [Expo Router](https://docs.expo.dev/router/introduction/)

- **Language:** TypeScript (Strict Mode)

- **UI Component Library:** [HeroUI Native](https://heroui.com/docs/native)

- **Styling:** Tailwind CSS via [Uniwind](https://docs.uniwind.dev/) (Dark Mode First)

- **State Management & DI:** [Zustand](https://zustand-demo.pmnd.rs/)

- **Authentication** — [Firebase Authentication](https://firebase.google.com/docs/auth) dengan penyedia Google (kode tersedia; pemetaan profil di SQLite, verifikasi native diperlukan)

- **Cloud backup & restore:** [Google Drive API](https://developers.google.com/workspace/drive/api/guides/appdata) menggunakan penyimpanan khusus aplikasi (`appDataFolder`) dengan izin akses terbatas (`drive.appdata`), rencana Fase 1

- **Product Analytics** — [Firebase Analytics](https://rnfirebase.io/analytics/usage) (`@react-native-firebase/analytics`, rencana Fase 1)

- **Crash Reporting** — [Firebase Crashlytics](https://rnfirebase.io/crashlytics/usage) (`@react-native-firebase/crashlytics`, rencana Fase 1)

- **Local Database:** [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) (`expo-sqlite`)

- **Secure Local Storage:** [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/) (`expo-secure-store`)

- **Networking:** [Axios](https://axios-http.com/)

- **Image Loading:** [Expo Image](https://docs.expo.dev/versions/latest/sdk/image/) (`expo-image`)

- **Logging:** [react-native-logs](https://github.com/onubo/react-native-logs)

- **Overlays & Gestures:** `react-native-screens`, `@lodev09/react-native-true-sheet`, `react-native-gesture-handler`, `react-native-reanimated`

- **Architecture:** Clean Architecture (3 Layers: Domain, Data, Presentation)

## 🏗️ Arsitektur Proyek (Clean Architecture)

Proyek ini menerapkan pemisahan tanggung jawab (_Separation of Concerns_) menggunakan **Clean Architecture 3 Layer** agar kode mudah diuji, skalabel, dan terbebas dari ketergantungan framework pada logika bisnis inti.

```
arthana/
├── app/                                # Expo Router (Entry point navigasi saja)
│   ├── _layout.tsx                     # Root Provider (HeroUINativeProvider, GestureHandler)
│   ├── index.tsx                       # Redirect handler (cek status onboarding)
│   ├── (onboarding)/                   # Route Onboarding (Welcome -> Auth -> Quiz -> Reveal -> Preview)
│   └── (tabs)/                         # Route Main Bottom Tabs (Dashboard, Transactions, Goals, Gold Vault)
│
├── src/
│   ├── core/                           # Shared infrastructure lintas fitur
│   │   ├── analytics/                  # Rencana layanan event dan validasi parameter lintas fitur
│   │   ├── di/                         # Manual Dependency Injection container
│   │   ├── errors/                     # Custom Failure & Exception classes
│   │   ├── logger/                     # Konfigurasi react-native-logs
│   │   ├── network/                    # Axios client & interceptors
│   │   ├── storage/                    # Singleton SQLite (expo-sqlite) & SecureStore wrapper
│   │   ├── theme/                      # Konfigurasi warna Dark Mode Arthana
│   │   └── utils/                      # Formatter Rupiah, tanggal, kalkulator gram
│   │
│   ├── shared/                         # Komponen UI & hooks global yang dipakai banyak fitur
│   │   ├── components/                 # Reusable HeroUI Native components (EmptyState, AppCard, dll.)
│   │   └── hooks/                      # Custom hooks lintas modul
│   │
│   └── features/                       # MODULAR FEATURES (Setiap fitur punya 3 layer mandiri)
│       ├── welcome/                    # Modul entry screen dan CTA awal
│       │   ├── domain/                 # Kontrak dan aturan bisnis welcome
│       │   ├── data/                   # Datasource dan model welcome bila diperlukan
│       │   └── presentation/           # WelcomeScreen dan ilustrasi
│       │
│       ├── auth/                       # Modul autentikasi pengguna
│       │   ├── domain/                 # User/session entities, repo interfaces, use cases
│       │   ├── data/                   # Datasources, model/mapper, repository implementations
│       │   └── presentation/           # Screen, controller, lifecycle service, Zustand store
│       │
│       ├── quiz/                       # Modul kuis rekomendasi metode budgeting
│       │   ├── domain/                 # QuizAnswer, persona entities, dan use cases
│       │   ├── data/                   # Datasource dan model quiz
│       │   └── presentation/           # QuizScreen, components, Zustand store
│       │
│       ├── budget/                     # Modul Auto-Budget Setup & Dashboard Limit
│       │   ├── domain/                 # Entities (Budget, CategoryLimit), Repo Interfaces, UseCases (GenerateAutoBudget)
│       │   ├── data/                   # DataSources (SQLite), Models, Repo Implementations
│       │   └── presentation/           # Screens (DashboardScreen, BudgetPreviewScreen), Components, Zustand Store
│       │
│       ├── transactions/               # Modul Core Cashflow Tracker & Impulse Detector
│       │   ├── domain/                 # Entities (Transaction + isImpulsive), Repo Interfaces, UseCases
│       │   ├── data/                   # DataSources (SQLite), Models, Repo Implementations
│       │   └── presentation/           # Screens (TransactionScreen, AddTransactionScreen), pemilih kategori dan riwayat
│       │
│       ├── goals/                      # Modul Sinking Funds & Financial Targets
│       │   ├── domain/                 # Entities (Goal), Repo Interfaces, UseCases (CalculateRoutineContribution)
│       │   ├── data/                   # DataSources (SQLite), Models, Repo Implementations
│       │   └── presentation/           # Screens (GoalsScreen), BottomSheets (CreateGoalSheet), Zustand Store
│       │
│       ├── gold/                       # Modul Arthana Vault (Gold Tracker & Price Chart)
│       │   ├── domain/                 # Entities (GoldAsset, GoldPrice), Repo Interfaces, UseCases (CalculateGoldPortfolio)
│       │   ├── data/                   # DataSources (SQLite & Axios Gold Price API), Models, Repo Implementations
│       │   └── presentation/           # Screens (GoldVaultScreen), BottomSheets (AddGoldSheet), Zustand Store
│       │
│       └── insight/                    # Modul Weekly Financial Insight (Arthana Pulse)
│           ├── domain/                 # Entities (WeeklyInsight), Repo Interfaces, UseCases (GenerateWeeklyInsight)
│           ├── data/                   # DataSources, Models, Repo Implementations
│           └── presentation/           # Components (PulseInsightCard), Zustand Store
│
├── global.css                          # Konfigurasi Tailwind CSS, Uniwind, & HeroUI Native
└── tsconfig.json                       # Konfigurasi Path Aliases (@core, @shared, @features)
```

Pedoman lengkap untuk pengembangan dan code review tersedia di [Arthana Coding Rules](docs/arthana-coding-rules.md). Gunakan modul Auth sebagai acuan struktur dan penamaan fitur baru.

### Aturan Ketergantungan (_Dependency Rule_)

1. **`domain`** tidak boleh mengimpor apa pun dari `data`, `presentation`, `react-native`, atau `heroui-native`.

2. **`data`** hanya bergantung pada `domain` untuk mengimplementasikan kontrak _repository_ menggunakan `expo-sqlite`, `expo-secure-store`, dan `axios`.

3. **`presentation`** menggunakan use case yang dirangkai di `core/di`. Zustand mengelola state UI, status proses dan hidrasi; akses SQLite, Firebase, dan SecureStore berada di layer data.

Dependensi auth dirangkai di [core/di/auth.ts](src/core/di/auth.ts), dan dependensi budget, kantong, transaksi, serta Goals di [core/di/finance.ts](src/core/di/finance.ts). Jalankan `npm run test:architecture` untuk memeriksa batas layer pada seluruh fitur. Tes ini juga berjalan di PR CI. [Contoh struktur autentikasi](src/features/auth/).

### Penanganan Exception dan Failure

Foundation lintas fitur tersedia di `@/core/errors`, tanpa dependensi React Native atau SDK:

- `AppException` menyimpan `kind`, `code`, pesan teknis dan `cause`. Gunakan subclass yang sesuai: `AuthenticationException`, `ConfigurationException`, `ConflictException`, `DatabaseException`, `NetworkException`, `NotFoundException`, `ServerException`, `StorageException`, `ValidationException`, atau `UnexpectedException`.
- **Data:** normalisasi kegagalan SDK, SQLite, SecureStore, dan API menggunakan `withException`. Exception yang sudah bertipe tidak dibungkus ulang.
- **Domain:** lempar exception bertipe untuk pelanggaran aturan bisnis, tanpa mengenal SDK atau pesan UI.
- **Presentation:** konversi exception dengan `toFailure(error)` menjadi `{ kind, code }`, kemudian gunakan mapper pesan i18n. Jangan tampilkan `cause`, pesan SDK, token, atau SQL mentah kepada pengguna.

Contoh penggunaan pada repository:

```ts
import { DatabaseException, withException } from "@/core/errors";

return withException(
  () => dataSource.load(),
  (cause) => new DatabaseException("load-failed", undefined, cause)
);
```

Modul auth sudah memakai pola ini untuk login Google, guest, pemetaan akun, onboarding, dan pemulihan sesi. Pembatalan Google Sign-In bukan kegagalan, sedangkan penulisan hint SecureStore bersifat best effort karena sesi SQLite tetap menjadi sumber kebenaran. Fitur lain dapat mengadopsi foundation yang sama tanpa membuat kelas error masing-masing.

## 🚀 Cara Menjalankan Proyek

### Prasyarat

- Node.js (v18 atau lebih baru)

- Aplikasi **Expo Go** di perangkat iOS/Android atau Android Studio / Xcode Simulator

> Modul native Firebase memerlukan build khusus. Setelah integrasi, gunakan profil EAS `development` untuk memeriksa event di [Analytics DebugView](https://firebase.google.com/docs/analytics/debugview). Uji laporan crash dengan profil `preview` tanpa debugger terhubung. [Panduan React Native Firebase untuk Expo](https://rnfirebase.io/)

Arthana menggunakan project Firebase yang sudah dibuat: [`arthana-f0a25`](https://console.firebase.google.com/project/arthana-f0a25/overview). Ikuti [panduan verifikasi autentikasi](docs/arthana-auth-verification.md) untuk konfigurasi Google Sign-In, pemasangan SDK native dan pemetaan akun. Analytics dan Crashlytics dikerjakan terpisah.

### Langkah Instalasi

1. **Clone repositori ini**

   ```bash
   git clone https://github.com/username/arthana.git
   cd arthana
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

   _(Jika menginstal pustaka inti secara terpisah, gunakan perintah berikut)_:

   ```bash
   npx expo install expo-sqlite expo-secure-store expo-image react-native-screens @lodev09/react-native-true-sheet
   npm install zustand axios react-native-logs
   ```

3. **Jalankan server pengembangan Expo**

   ```bash
   npm run start
   ```

4. **Buka aplikasi**

   - Scan QR code yang muncul di terminal menggunakan aplikasi **Expo Go** (Android/iOS).

   - Atau tekan `a` untuk membuka di Android Emulator / `i` untuk iOS Simulator.

> **Catatan:** HeroUI Native difokuskan untuk platform mobile (**iOS & Android**) dan tidak direkomendasikan dijalankan pada target Expo Web.

## 🗺️ Roadmap (V2)

- [ ] Integrasi baca mutasi rekening otomatis (Open Banking API)

- [ ] Sistem _gamification_ lanjutan (_points & rewards_ saat berhasil menahan pengeluaran impulsif)

- [ ] Ekspor laporan keuangan bulanan ke PDF/CSV

## 🚀 CI/CD & Rilis

**GitHub Actions** menjalankan typecheck, ESLint, dan Prettier pada pull request ke `main` lewat [PR Quality Check](.github/workflows/pr-check.yml).

**EAS Workflows** (`.eas/workflows/`) menangani OTA update serta build & submit produksi.

- **OTA Update (`check-and-ota.yml`)**: Otomatis berjalan saat `push` ke branch `main`. Menjalankan `npx tsc --noEmit`, `npm run lint`, dan `npm run format:check`, lalu mengirim OTA update ke branch `production`.
- **Production Build & Submit (`release-build.yml`)**: Otomatis berjalan saat `push` tag `v*` (contoh: `v1.0.0`). Menjalankan build Android & iOS (`profile: production`) dengan `autoIncrement` build number dari EAS, lalu submit ke Play Store & App Store.

### Cara Test & Rilis

1. **Pengecekan lokal sebelum push:**
   ```bash
   npm run typecheck
   npm run lint
   npm run format:check
   ```
2. **Test OTA Update:**
   ```bash
   git push origin main
   ```
3. **Test Production Build & Submit:**
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
   Pantau progres workflow melalui **Expo Dashboard → Project → Workflows**.

## 🔒 Lisensi

**Proprietary & Confidential — All Rights Reserved.**  
© 2026 Arthana. Seluruh kode sumber, desain, dan aset di dalam repositori ini bersifat tertutup dan rahasia. Dilarang menyalin, memodifikasi, mendistribusikan, atau menggunakan bagian mana pun dari proyek ini tanpa izin tertulis resmi dari pemilik proyek.
