# 🪙 Arthana — Smart Budget & Gold Planner

> _"Budgeting Sesuai Persona Kamu — Kenali Gaya Cuanmu, Rancang Masa Depanmu."_

**Arthana** (_Artha_ + _Persona_) adalah aplikasi _financial planner_ mobile-first (iOS & Android) yang dirancang khusus untuk Gen Z dan Milenial muda. Arthana menggabungkan psikologi keuangan melalui **Budgeting Method Recommendation Engine**, pencatatan _cashflow_ yang _frictionless_, serta fitur lokalisasi unik berupa pelacak investasi emas (**Arthana Vault**) dengan pendekatan komunikasi Gen Z yang kasual, _relatable_, dan jauh dari kesan kaku (_no spreadsheet vibes_).

## ✨ Fitur Utama

### Phase 1 — Core Personal Finance

#### 🔐 Login Google dan mode tamu

Arthana akan menggunakan **Firebase Authentication** untuk login dengan akun Google. Login Google bersifat opsional: pengguna cukup mengisi nama panggilan untuk mengikuti kuis, mengatur budget, dan mencatat keuangan sebagai tamu dengan profil lokal di perangkat. Akun Google diperlukan saat pengguna ingin mengaktifkan fitur keamanan aplikasi atau backup Google Drive.

Satu instalasi Arthana memiliki satu profil lokal. Guest adalah status penggunaan lokal tanpa identitas Google yang sedang terverifikasi, termasuk ketika akun perlu dihubungkan ulang. Menghubungkan atau memutuskan koneksi Google tidak membuat profil baru, mengulang onboarding, atau menghapus data keuangan. Nama panggilan dan UUID lokal tetap sama. Saat aplikasi dibuka, profil dan data keuangan dimuat dari SQLite terlebih dahulu. Kegagalan SDK atau ketidakcocokan identitas Google hanya menonaktifkan fitur khusus Google; UID yang tersimpan tidak dihapus otomatis. [Detail alur akun di ERD](docs/arthana-erd.md#akun-google-dan-profil-tamu)

SQLite versi 7 menyimpan satu profil lokal, setup budget, kantong beserta gambar ikon kustom, subkategori, transaksi, dan Goals beserta status arsip. Mode tamu, pemulihan sesi, dan proteksi route sudah terintegrasi dalam kode aplikasi. [Verifikasi manual autentikasi](#verifikasi-autentikasi)

#### 🔒 Keamanan aplikasi dan backup Google Drive

- **Kunci aplikasi:** Pengguna yang telah menautkan akun Google dapat memilih untuk mengaktifkan PIN dan autentikasi biometrik pada perangkat yang mendukungnya.
- **Backup & restore:** Cadangkan data profil finansial dari SQLite ke Google Drive milik pengguna, secara manual atau otomatis (opsional). Pemulihan cadangan dilakukan dari aplikasi setelah login dengan akun Google yang sama dan konfirmasi pengguna.
- **Local-first:** Budget, kantong, transaksi, dan target tetap tersimpan di perangkat serta dapat dikelola tanpa internet. Login tidak otomatis memberikan izin akses Drive atau memulai backup; backup bukan sinkronisasi real-time antardevice.
- **Profil:** Dibuka melalui avatar/badge persona di Dashboard atau shortcut di Pengaturan. Memuat identitas pengguna, Financial Profile, penggantian metode budgeting, ulang kuis, koleksi pencapaian, serta opsi menghubungkan atau memutuskan koneksi Google.
- **Pencapaian (_Achievements_):** Grid responsif dengan ilustrasi badge 3D clay yang senada dengan maskot Arthana untuk aktivitas budgeting seperti transaksi pertama dan target tabungan tercapai. Bisa diakses tanpa login. Saat ini halaman menggunakan data contoh; aturan unlock dan penyimpanan badge belum diimplementasikan. Fase rilis belum ditetapkan.
- **Pengaturan:** Dibuka melalui ikon gear di Dashboard. Menu Keamanan & backup mengarahkan tamu ke layar login dan menampilkan akses PIN serta halaman backup untuk akun yang terhubung. Pengaturan juga memuat budget, preferensi dan informasi aplikasi. Bahasa aplikasi dapat mengikuti sistem (default), Bahasa Indonesia, atau English. Pilihan disimpan di SecureStore; mode sistem mengikuti bahasa perangkat saat aplikasi dibuka atau kembali aktif, dengan fallback Bahasa Indonesia. Bahasa juga dapat diganti langsung melalui menu ikon globe di Welcome sebelum login atau onboarding. Tema aplikasi dapat mengikuti sistem (default), Terang, atau Gelap. Perubahan langsung terlihat saat pratinjau, disimpan di SecureStore setelah menerapkan pilihan, dan dikembalikan bila pemilih ditutup tanpa konfirmasi. Mode sistem mengikuti perubahan tema perangkat.
- **Pola beranda** tersedia di **Pengaturan → Tampilan & preferensi**. Pilih Kontur organik (bawaan), Gelombang, Geometris, Gradasi lembut, Doodle finansial, atau Polos untuk melihat pratinjau dengan warna persona aktif. Pilih **Terapkan** untuk menyimpannya di perangkat. Menutup pemilih tanpa konfirmasi mempertahankan pola sebelumnya.

**Status saat ini:** Mode tamu menggunakan SQLite sungguhan. Integrasi Google/Firebase Auth, SDK native, dan koneksi UID langsung di `users.firebase_uid` pada satu profil lokal sudah tersedia tanpa Cloud Functions atau Firestore. Konfigurasi OAuth dan pengujian perangkat masih diperlukan. PIN/biometrik serta backup/restore Drive belum fungsional. [Spesifikasi di PRD](docs/arthana-prd.md#48-akun-keamanan-dan-backup-data)

#### 1. 🧠 Budgeting Method Recommendation Engine (_Arthana Quiz_)

Kuis interaktif saat _onboarding_ untuk menganalisis gaya _spending_, tingkat impulsivitas, tujuan finansial pengguna guna merekomendasikan metode _budgeting_ paling tepat lengkap dengan **Financial Profile Badge**:

- **Okane Kakeibo** — _The Zen Accountant_

- **50/30/20 Rule** — _The Balanced Harmonist_

- **Zero-Based Budgeting** — _The Money Architect_

- **Sinking Fund Strategy** — _The Goal Crusher_

- **FIRE Mode (Advanced)** — _The Freedom Fighter_

**Status:** Kuis fungsional secara lokal dan offline. Sumber konfigurasi ada di `src/features/quiz/data/datasources/local-quiz-datasource.ts`, dengan copy di locale `id.json` dan `en.json`. Setiap opsi memberi satu poin ke metode terkait. Hasil seri ditentukan berdasarkan jawaban Q3, Q4, Q5, Q1, Q2 secara berurutan. Jawaban, skor, dan rekomendasi sementara berada di memori sesi saja; SQLite hanya menyimpan metode aktif dan data budget. Perubahan pertanyaan atau aturan scoring memerlukan kenaikan versi konfigurasi serta pembaruan aplikasi.

Guest dan Google memakai alur kuis yang sama. Pengguna dapat mengganti pilihan rekomendasi sebelum membuat budget. Mengganti metode dari Profil atau lewat kuis ulang langsung memperbarui label dan urutan kategori bulan berjalan sambil mempertahankan limit, pemasukan rencana, transaksi, saldo kantong, dan Goals. Periode yang baru dibentuk berikutnya memakai pembagian default metode baru. Jika metode sudah diganti sebelum pembaruan aplikasi, konfirmasi kembali metode aktif dari Profil untuk menjadwalkan pembagian default. Event analytics kuis mengikuti PRD; SDK Analytics belum diintegrasikan.

Sesi profil diekspos melalui `auth/presentation/services/profile-session.ts`, sedangkan pilihan metode untuk setup diekspos melalui `quiz/presentation/services/quiz-session.ts`. Maskot dan tampilan profil mengikuti metode aktif melalui `useProfilePersona`. Module [Onboarding](src/features/onboarding/) memeriksa kepemilikan sesi kuis dan mengoordinasikan setup awal.

### 2. ⚡ Auto-Budget Setup (_Smart Templates_)

Menghilangkan _"blank state hell"_. Setelah kuis pertama, sistem membuatkan kategori dan proporsi limit pengeluaran berdasarkan metode terpilih dan pemasukan bulanan pengguna ketika pengguna mengonfirmasi setup.

**Arsitektur onboarding:** `features/onboarding` memiliki screen pemasukan, preview budget, saldo awal, setup target opsional, dan setup selesai. Gate dan controller berada di presentation; aturan akses serta orkestrasi penyelesaian setup berada di domain. `core/di/onboarding.ts` merangkai use case dengan kontrak sesi Auth, pilihan Quiz, dan use case Budget. Budget tetap memiliki validasi nominal, aturan alokasi dan repository SQLite. Auth hanya mempublikasikan profil selesai setelah budget tersimpan untuk ID profil yang sama. Tidak ada database, repository, atau store baru untuk onboarding; status selesai tetap diturunkan dari SQLite.

**Setup target pertama:** Setelah Cash Setup sukses, pengguna yang memilih Sinking Fund saat onboarding dapat membuat satu target melalui form Goals yang sudah ada atau memilih Nanti aja. Saran setoran dan estimasi durasi memakai alokasi Target Utama yang telah disimpan, termasuk penyesuaian di Budget Preview. Target tersimpan lewat alur finansial yang sama tanpa setoran otomatis atau perubahan saldo Cash. Jika langkah opsional dilewati atau aplikasi ditutup setelah Cash Setup, budget tetap utuh dan pengguna dapat membuat target pertamanya dari Dashboard. Metode lain langsung menuju Setup Complete.

### 3. 💸 Core Cashflow Tracker & Impulse Detector

- Pencatatan pemasukan, pengeluaran, dan transfer di halaman Tambah Transaksi. Subkategori pengeluaran kustom dapat dibuat dengan pilihan ikon dari detail kategori budget maupun langsung dari form tambah/edit transaksi. Subkategori baru otomatis terpilih di form transaksi; pembatalan kembali ke pemilih kategori tanpa mengubah draft.

- Dashboard visual untuk memantau sisa limit harian, mingguan, dan bulanan. Shortcut **Lihat semua** dari detail kategori hanya memuat kantong anggota kategori tersebut, termasuk hasil pencarian; shortcut dashboard tetap memuat semua kantong.

- **Lihat laporan** pada card sisa budget membuka Ringkasan keuangan bulanan. Tersedia pemilih bulan, pemakaian kategori, grafik pemasukan/pengeluaran harian, ringkasan transaksi dan impulsif, saldo kantong saat ini, serta pratinjau PDF/CSV. Data berasal dari workspace SQLite profil aktif; perbandingan memakai alokasi periode terpilih jika tersedia, atau alokasi kini dengan keterangan jelas jika periode lama belum memiliki rencana. Transfer dan setoran target tidak dihitung sebagai arus uang eksternal. Pembuatan dan berbagi file PDF/CSV masih dalam roadmap.

- **Toggle "Pengeluaran Impulsif"**: Menandai transaksi impulsif untuk bahan evaluasi perilaku finansial.

### 4. 🎯 Goals & Sinking Funds

Pelacakan tabungan berbasis tujuan spesifik (Dana Darurat, Liburan, Nikah, dll.) lengkap dengan _progress tracker_ visual dan perhitungan kontribusi rutin otomatis.

Semua metode budgeting memakai **batas lunak setoran bulanan**. Semua target berbagi satu pos. Arthana menghitung sisanya dari alokasi bulan berjalan dikurangi total setoran ke seluruh target dari semua kantong, termasuk target yang sudah tercapai. Nominal target tetap bebas.

Nama pos di dialog mengikuti Budget Preview dan metode yang tersimpan untuk bulan berjalan.

| Metode       | Pos setoran target    |
| ------------ | --------------------- |
| 50/30/20     | Tabungan & masa depan |
| Kakeibo      | Pengalaman & tabungan |
| Zero-Based   | Tabungan & target     |
| Sinking Fund | Target utama          |
| FIRE Mode    | Investasi & kebebasan |

Misalnya, dari budget Rp1.500.000, kamu sudah menyetor Rp1.000.000 untuk laptop dan Rp300.000 untuk liburan. Sisa budget bulan ini Rp200.000. Kalau kamu menyetor Rp500.000 lagi, Arthana meminta konfirmasi karena totalnya akan menjadi Rp1.800.000, lebih Rp300.000 dari budget. Pilih **Ubah setoran** untuk kembali ke form atau **Tetap simpan** jika saldo tersedia di kantong mencukupi.

Konfirmasi berlaku saat menambah atau menaikkan setoran. Saat mengedit, nominal lama diganti agar tidak terhitung dua kali. **Setup Target** setelah Cash Setup tetap opsional dan khusus Sinking Fund.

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

- **Styling:** Tailwind CSS via [Uniwind](https://docs.uniwind.dev/) (Light, Dark & System)

- **State Management & DI:** [Zustand](https://zustand-demo.pmnd.rs/)

- **Authentication** — [Firebase Authentication](https://firebase.google.com/docs/auth) dengan penyedia Google (kode tersedia; pemetaan profil di SQLite, verifikasi native diperlukan)

- **Cloud backup & restore:** [Google Drive API](https://developers.google.com/workspace/drive/api/guides/appdata) menggunakan penyimpanan khusus aplikasi (`appDataFolder`) dengan izin akses terbatas (`drive.appdata`), rencana Fase 1

- **Product Analytics** — [Firebase Analytics](https://rnfirebase.io/analytics/usage) (`@react-native-firebase/analytics`, rencana Fase 1)

- **Crash Reporting** — [Firebase Crashlytics](https://rnfirebase.io/crashlytics/usage) (`@react-native-firebase/crashlytics`, rencana Fase 1)

- **Local Database:** [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) (`expo-sqlite`)

- **Secure Local Storage:** [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/) (`expo-secure-store`)

- **Image Loading:** [Expo Image](https://docs.expo.dev/versions/latest/sdk/image/) (`expo-image`)

- **Logging:** [react-native-logs](https://github.com/onubo/react-native-logs)

- **Overlays & Gestures:** `react-native-screens`, `@lodev09/react-native-true-sheet`, `react-native-gesture-handler`, `react-native-reanimated`

- **Architecture:** Clean Architecture (3 Layers: Domain, Data, Presentation)

## 🏗️ Arsitektur Proyek (Clean Architecture)

Proyek ini menerapkan pemisahan tanggung jawab (_Separation of Concerns_) menggunakan **Clean Architecture 3 Layer** agar kode mudah diuji, skalabel, dan terbebas dari ketergantungan framework pada logika bisnis inti.

```text
arthana/
├── app/                         # Route Expo Router
├── src/
│   ├── core/
│   │   ├── di/                  # Dependency injection
│   │   ├── errors/              # Exception & Failure
│   │   ├── i18n/                # Lokalisasi ID/EN
│   │   ├── logger/              # Logging
│   │   ├── storage/             # SQLite dan migrasi
│   │   └── utils/               # Utilitas dan katalog kategori
│   ├── shared/                  # Komponen UI, hooks, tipe lintas fitur
│   └── features/
│       ├── auth/                # Google & Guest, profil dan sesi
│       ├── onboarding/          # Gate, alur dan penyelesaian setup awal
│       ├── budget/              # Aturan, penyimpanan dan limit anggaran
│       ├── finance/             # Ledger, Goals, saldo, operasi atomik
│       ├── pockets/             # Kantong dan keanggotaan kategori
│       ├── dashboard/           # Ringkasan data finansial
│       ├── transactions/        # Form, riwayat, subkategori transaksi
│       ├── goals/               # UI dan aturan target tabungan
│       ├── quiz/                # Rekomendasi metode budgeting
│       └── ...                  # Welcome, Profile, Settings, Security, dll.
├── docs/
├── global.css
└── tsconfig.json
```

Fitur yang membutuhkan penyimpanan menggunakan tiga layer `data`, `domain`, dan `presentation`. Fitur UI-only tidak perlu folder kosong. Gold Vault dan Arthana Pulse tetap berada pada roadmap. Ledger finansial lintas fitur dikelola melalui `finance`; Dashboard bukan pemilik penyimpanan.

Pedoman lengkap untuk pengembangan dan code review tersedia di [Arthana Coding Rules](docs/arthana-coding-rules.md). Gunakan modul Auth sebagai acuan struktur dan penamaan fitur baru.

### Aturan Ketergantungan (_Dependency Rule_)

1. **`domain`** tidak boleh mengimpor apa pun dari `data`, `presentation`, `react-native`, atau `heroui-native`.

2. **`data`** hanya bergantung pada `domain` untuk mengimplementasikan kontrak _repository_ menggunakan infrastruktur yang relevan, seperti `expo-sqlite` dan Firebase Auth.

3. **`presentation`** menggunakan use case yang dirangkai di `core/di`. Zustand mengelola state UI, status proses dan hidrasi; akses SQLite, Firebase, dan SecureStore berada di layer data.

Dependensi auth dirangkai di [core/di/auth.ts](src/core/di/auth.ts), alur setup awal di [core/di/onboarding.ts](src/core/di/onboarding.ts), dan dependensi budget, kantong, transaksi, serta Goals di [core/di/finance.ts](src/core/di/finance.ts). [Contoh struktur autentikasi](src/features/auth/).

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

Modul auth sudah memakai pola ini untuk login Google, guest, pemetaan akun, onboarding, dan pemulihan sesi. Pembatalan Google Sign-In bukan kegagalan, dan profil lokal dan status onboarding ditentukan dari SQLite, sedangkan fitur Google memerlukan identitas native yang cocok. Fitur lain dapat mengadopsi foundation yang sama tanpa membuat kelas error masing-masing.

## 🚀 Cara Menjalankan Proyek

### Prasyarat

- Node.js 26 (sesuai CI)

- Development build di perangkat Android/iOS atau Android Studio / Xcode Simulator

> Modul native Firebase memerlukan build khusus. Setelah integrasi, gunakan profil EAS `development` untuk memeriksa event di [Analytics DebugView](https://firebase.google.com/docs/analytics/debugview). Uji laporan crash dengan profil `preview` tanpa debugger terhubung. [Panduan React Native Firebase untuk Expo](https://rnfirebase.io/)

Arthana menggunakan project Firebase yang sudah dibuat: [`arthana-f0a25`](https://console.firebase.google.com/project/arthana-f0a25/overview). Ikuti [konfigurasi Google Sign-In](#konfigurasi-google-sign-in) dan [verifikasi autentikasi](#verifikasi-autentikasi). Analytics dan Crashlytics dikerjakan terpisah.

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
   npm install zustand react-native-logs
   ```

3. **Jalankan server pengembangan Expo**

   ```bash
   npm run android
   # atau npm run ios
   ```

4. **Jalankan Metro untuk development build yang sudah terpasang**

   ```bash
   npx expo start --dev-client
   ```

   Buka development client dari perangkat atau tekan `a` (Android) / `i` (iOS).

> **Catatan:** HeroUI Native difokuskan untuk platform mobile (**iOS & Android**) dan tidak direkomendasikan dijalankan pada target Expo Web.

### Konfigurasi Google Sign-In

1. Aktifkan provider Google di [Firebase Authentication](https://console.firebase.google.com/project/arthana-f0a25/authentication/providers). Pastikan package Android dan bundle ID iOS adalah `com.arthana.app`.
2. Tambahkan SHA-1 sertifikat Android sesuai build yang digunakan (debug, EAS, atau Play App Signing). Untuk melihat sertifikat lokal:
   ```bash
   cd android && ./gradlew signingReport
   ```
3. Unduh ulang `google-services.json` dan `GoogleService-Info.plist` setelah konfigurasi Firebase berubah. Gunakan path yang sudah dikonfigurasi pada project/EAS. JSON Android perlu OAuth Web Client ID (client type 3); plist iOS perlu `CLIENT_ID` dan `REVERSED_CLIENT_ID`.
4. SDK Google dan Firebase Auth sudah terdaftar di `package.json`. Jalankan `npm install`. Jika Web Client ID tidak terdeteksi dari JSON, atur `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` ke OAuth Web Client ID proyek yang sama. Jangan memasukkan client secret.
5. Setelah perubahan konfigurasi/plugin native, jalankan `npx expo prebuild`, periksa hasilnya, lalu rebuild dengan `npm run android` atau `npm run ios`. Hindari `--clean` dan jangan uninstall/clear data instalasi yang menyimpan data pengguna.

Firebase Authentication saja sudah cukup; tidak perlu Firestore atau Cloud Functions. Perubahan kode SQLite saja cukup dengan reload development build yang sudah memiliki SDK.

### Verifikasi autentikasi

Jalankan `npm test` dengan Node.js 26 untuk menjalankan semua tes otomatis yang juga diperiksa pada PR ke `development` dan `main`.

- `npm run test:core` menguji infrastruktur dan utilitas inti.
- `npm run test:auth` menguji controller sesi dan penyimpanan profil di SQLite dalam memori.
- `npm run test:quiz` menguji konfigurasi lokal, scoring (termasuk seluruh 3.125 kombinasi jawaban), aturan seri, sesi kuis, pemilihan metode, dan pesan error.
- `npm run test:onboarding` menguji gate, validasi kepemilikan, orkestrasi penyimpanan dan rollback setup menggunakan SQLite dalam memori.
- `npm run test:finance` menguji domain finansial, pembentukan periode, transaksi dan saldo, target tabungan, validasi model, konsistensi kepemilikan, rollback SQLite, serta konkurensi store.
- `npm run test:ui` menguji interaksi Guest, Google, pemulihan sesi, akses layar, reset pabrik, quiz, editor budget bulanan, dan alur setup awal dengan Jest Expo dan React Native Testing Library. Gunakan `npm run test:ui -- tests/onboarding` untuk skenario layar onboarding saja. Gunakan `npm run test:ui -- tests/quiz` untuk menjalankan skenario layar quiz saja. Gunakan `npm run test:ui -- factory-reset` untuk menjalankan skenario reset saja.

Tes UI memakai Expo Router, controller, dan terjemahan aplikasi. Google, penyimpanan preferensi, serta komponen native tertentu disimulasikan. Skenario integrasi reset menggunakan SQLite dalam memori untuk memeriksa bahwa pembatalan mempertahankan transaksi dan konfirmasi menghapusnya. Tidak ada data perangkat yang digunakan. Periksa transisi animasi, keyboard, dan autentikasi Google native secara terpisah di perangkat.

Gunakan development build dengan konfigurasi OAuth valid dan perangkat pengujian Android/iOS.

- Guest: isi nama, batalkan sheet atau uji input kosong, selesaikan kuis/setup budget. Catat transaksi, kantong, dan Goals. Tutup paksa aplikasi lalu buka offline; data dan onboarding harus tetap sama.
- Skema saat ini: versi 4. Migrasi 004 menambahkan pilihan sumber nama tampilan profil tanpa mengubah nama panggilan atau data finansial yang ada. Migrasi 003 membatasi tabel `users` menjadi maksimal satu baris dan menghapus `local_session`. Migrasi menolak database yang memiliki beberapa profil tanpa menghapus datanya. Untuk perangkat development dengan data lama yang tidak diperlukan, uninstall atau clear data sesuai keputusan pengguna sebelum instalasi baru.
- Google: batalkan pemilih akun, konfirmasi penautan, atau kembali dari layar Auth sebelum penautan dimulai; profil lokal tidak berubah. Saat transaksi penautan berlangsung, navigasi keluar dibatasi hingga operasi selesai. Hubungkan Google dari Guest; jumlah profil, UUID, nama lokal, data keuangan dan status onboarding harus tetap sama.
- Putuskan koneksi Google dari Profil atau Pengaturan; data lokal harus tetap tersedia dan menu PIN/backup kembali meminta Google. Hubungkan kembali akun yang sama atau akun lain setelah koneksi sebelumnya diputus. Sesi Google dengan identitas native yang cocok dipulihkan offline; identitas yang tidak cocok atau SDK yang tidak tersedia tidak menghapus UID tersimpan. Login Google baru memerlukan koneksi. Pastikan tetap berada di layar Profil/Pengaturan setelah koneksi berubah, tanpa memuat ulang workspace finansial. Jika pemutusan tautan lokal berhasil tetapi sign-out native gagal, toast memperingatkan pengguna dan fitur Google tetap dinonaktifkan. Gunakan kembali opsi Putuskan koneksi Google untuk mencoba menutup sesi native; opsi tetap ada jika pembersihan belum berhasil.
- Untuk menguji reset pabrik, gunakan profil uji yang berisi transaksi, kantong, Goals, dan preferensi yang sudah diubah. Buka **Pengaturan → Data aplikasi → Reset pabrik**. Pastikan **Hapus data** hanya muncul jika kolom berisi `RESET` persis. Ketik `RESET`, pilih **Batal**, lalu buka lagi dan periksa bahwa kolom kosong serta data uji masih tersedia. Ketik `RESET` lalu pilih **Hapus data**. Pastikan aplikasi kembali ke layar sambutan dengan preferensi awal, tombol kembali tidak membuka workspace lama, dan onboarding berikutnya membuat profil kosong dengan UUID baru. Ulangi dengan profil tertaut Google untuk memeriksa sign-out.
- Onboarding: kembali dari intro kuis ke Welcome dan lanjutkan lagi. Profil, koneksi akun, serta nama harus tetap sama; tidak perlu mengisi nama ulang.
- Pemulihan: buka aplikasi dengan profil tertaut saat SDK Google tidak tersedia atau identitas native berbeda. Data keuangan lokal tetap dapat digunakan, Profil menawarkan hubungkan ulang, dan kolom Firebase UID tidak berubah. Hanya kegagalan akses SQLite yang memblokir pemulihan sesi lokal dan menawarkan coba lagi.
- Greeting dashboard: ketuk sapaan atau tombol edit pada kartu identitas Profil untuk mengubah nama panggilan; pada akun Google terverifikasi, aktifkan **Gunakan nama profil Google** untuk memakai nama Google lengkap di Profil dan Pengaturan serta nama depan di greeting, tanpa menghapus nama panggilan lokal. Simpan, buka kembali aplikasi, nonaktifkan toggle, dan putuskan koneksi untuk memeriksa pemulihan nama lokal. Avatar tetap membuka Profil.
- Avatar dan email: periksa Dashboard, Profil, dan Pengaturan. Email Google terverifikasi ditampilkan di Profil; foto dan email lama tidak boleh tampil ketika identitas belum terverifikasi atau koneksi diputus.
- Perangkat baru: identitas Google sama tidak berarti data finansial otomatis tersedia. Backup Drive, PIN, dan biometrik masih belum fungsional.

### Verifikasi Arthana Quiz

- Selesaikan lima pertanyaan secara offline dengan pilihan satu metode yang sama; ulangi untuk kelima metode. Uji skor seri Kakeibo dan Sinking Fund dengan dua poin masing-masing, lalu pastikan jawaban Q3/Q4 menentukan pemenang sesuai urutan tie-break.
- Kembali ke pertanyaan sebelumnya dan ganti jawaban. Periksa bahwa jawaban terakhir menggantikan jawaban lama dan tombol lanjut hanya aktif setelah opsi dipilih.
- Pada hasil kuis, preview metode lain lalu batalkan. Periksa bahwa persona dan tema kembali ke pilihan sebelumnya. Pilih metode lain dan selesaikan setup, lalu buka ulang aplikasi untuk memastikan metode akhir yang tersimpan.
- Untuk Sinking Fund, ubah alokasi Target Utama di Budget Preview, selesaikan Cash Setup, lalu buat target pertama. Cocokkan saran setoran dan estimasi dengan alokasi final. Pastikan target muncul di Dashboard/Goals dengan setoran Rp0, tanpa perubahan saldo Cash. Pada profil uji lain, tutup form, pilih Nanti aja atau tutup paksa aplikasi saat Setup Target; pembukaan aplikasi berikutnya harus masuk Dashboard tanpa mengulang kuis, dan target dapat dibuat dari Dashboard. Metode lain langsung menuju Setup Complete.
- Dari Profil, ulangi kuis, batalkan di intro atau hasil, lalu ulangi dan konfirmasi metode berbeda. Pastikan tema dan label kategori periode berjalan mengikuti metode baru. Bandingkan periode lampau, pemasukan, limit, transaksi, saldo kantong, dan Goals sebelum dan sesudah. Semuanya harus tetap sama.
- Jika penyimpanan kuis ulang gagal, pastikan pilihan dan warna pratinjau tetap sesuai. Coba simpan lagi, lalu periksa metode aktif di Profil. Jika pengguna membatalkan, tema harus kembali ke metode yang tersimpan.
- Buka halaman loading, hasil, atau setup tanpa sesi kuis yang sah. Aplikasi harus mengarahkan ke alur kuis atau dashboard tanpa menyimpan metode fallback. Reset profil harus membuang sesi kuis sementara.
- Periksa tampilan pada mobile/tablet, bahasa ID/EN, dan mode terang/gelap.

### Verifikasi workspace finansial dan foundation UI

- Buka Pengaturan → Budget bulanan. Ubah alokasi hingga jumlahnya sesuai pemasukan rencana, simpan, lalu periksa dashboard. Limit bulan lain, saldo kantong dan Goals tidak berubah. Preset dari detail kategori membuka editor yang sama untuk ditinjau. Metode dan label kategori mengikuti periode yang dibuka. **Kembalikan pembagian awal** membagi ulang draft sesuai template dengan pemasukan yang sedang diedit; data baru berubah setelah simpan.
- Pada profil uji, ubah metode dari Sinking Fund ke FIRE dengan limit yang berbeda dari template FIRE. Pastikan budget bulan ini mempertahankan seluruh nominal. Buka ulang aplikasi pada bulan berikutnya dan pastikan periode baru memakai pembagian FIRE 70/20/10. Periksa bahwa periode lama dan transaksi tetap utuh. Pada pergantian berikutnya tanpa ganti metode, pastikan periode baru menyalin rencana terakhir yang valid.
- Uji transaksi pada bulan dengan limit tersedia, lalu tanggal yang belum memiliki periode atau limit kategori; penolakan tidak boleh mengubah saldo, transaksi atau dana target. Uji transfer, edit, hapus, serta setoran target dan buka ulang aplikasi.
- Uji setoran di kelima metode melalui Detail Target, Tambah Transaksi, dan Edit Transaksi. Cocokkan nama pos dengan Budget Preview dalam bahasa Indonesia dan Inggris. Nominal tepat sebesar sisa budget langsung tersimpan, sedangkan kelebihan Rp1 memicu dialog. Batalkan dan cek isian tetap ada. Konfirmasi sekali, buka ulang aplikasi, lalu cek riwayat dan total di Dashboard. Cek juga alokasi Rp0, saldo kurang, dan tanggal di bulan lain.
- Uji pilihan bahasa, tema dan tab awal dalam kondisi sukses/gagal, lalu buka ulang aplikasi. Gunakan Android/iOS HP dan tablet: buka ketiga picker Settings; scroll panjang, geser untuk menutup, batal/konfirmasi, fokus dan backspace pada input, keyboard terbuka/tertutup, serta sheet samping tablet.
- Jalankan `npm run typecheck`, `npm run lint`, `npm run format:check`, dan `npm test`. ESLint memeriksa batas layer dan pemakaian foundation HeroUI selain aturan TypeScript/Expo.

**Periksa SQLite:** buka SQLite inspector atau salinan konsisten database `arthana.db` (sertakan WAL bila diperlukan). Jalankan query read-only:

```sql
PRAGMA user_version;      -- 7
PRAGMA foreign_key_check; -- tidak ada baris
SELECT id, display_name, firebase_uid FROM users;
SELECT COUNT(*) AS profile_count FROM users; -- 0 sebelum setup, 1 setelah masuk
SELECT name FROM sqlite_master
WHERE type = 'table' AND name IN ('account_links', 'pending_account_links', 'profile_finance', 'local_session'); -- tidak ada baris
SELECT id, user_id, name, balance_rp, reserved_savings_rp FROM pockets;
SELECT id, user_id, type, amount_rp, occurred_on FROM transactions;
SELECT id, user_id, name, target_rp FROM goals;
```

Database instalasi baru belum memiliki profil. Guest memiliki UID NULL; penautan Google mengisi UID pada UUID yang sama, dan pemutusan koneksi mengosongkannya kembali. Seluruh data finansial mempertahankan `user_id` yang sama. Jangan membagikan hasil query yang berisi UID atau informasi finansial.

**Log error:** cari tag `[Auth]` di terminal Metro atau tekan `j` untuk membuka React Native DevTools. Untuk Android via ADB:

```bash
adb logcat -s ReactNativeJS:V | grep -F '[Auth]'
```

Jika `google-client-id-invalid`, periksa OAuth Web Client ID. Jika `sdkCode: "10"`, periksa package identifier dan SHA-1.

## 🗺️ Roadmap (V2)

- [ ] Integrasi baca mutasi rekening otomatis (Open Banking API)

- [ ] Sistem _gamification_ lanjutan (_points & rewards_ saat berhasil menahan pengeluaran impulsif)

- [ ] Ekspor laporan keuangan bulanan ke PDF/CSV

## 🚀 CI/CD & Rilis

**GitHub Actions** menjalankan typecheck, seluruh tes otomatis, ESLint, dan Prettier pada pull request ke `main` lewat [PR Quality Check](.github/workflows/pr-check.yml). Pull request ke `development` menjalankan `npm test` lewat [Development PR Tests](.github/workflows/development-pr-tests.yml).

**EAS Workflows** (`.eas/workflows/`) menangani OTA update serta build & submit produksi.

- **OTA Update (`check-and-ota.yml`)**: Otomatis berjalan saat `push` ke branch `main`. Menjalankan `npx tsc --noEmit`, `npm run lint`, dan `npm run format:check`, lalu mengirim OTA update ke branch `production`.
- **Production Build & Submit (`release-build.yml`)**: Otomatis berjalan saat `push` tag `v*` (contoh: `v1.0.0`). Menjalankan build Android & iOS (`profile: production`) dengan `autoIncrement` build number dari EAS, lalu submit ke Play Store & App Store.

### Pengecekan dan Rilis

1. **Pengecekan lokal sebelum push:**
   ```bash
   npm run typecheck
   npm run lint
   npm run format:check
   ```
2. **OTA Update:**
   ```bash
   git push origin main
   ```
3. **Production Build & Submit:**
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
   Pantau progres workflow melalui **Expo Dashboard → Project → Workflows**.

## 🔒 Lisensi

**Proprietary & Confidential — All Rights Reserved.**  
© 2026 Arthana. Seluruh kode sumber, desain, dan aset di dalam repositori ini bersifat tertutup dan rahasia. Dilarang menyalin, memodifikasi, mendistribusikan, atau menggunakan bagian mana pun dari proyek ini tanpa izin tertulis resmi dari pemilik proyek.
