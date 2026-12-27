# Arthana Coding Rules

Pedoman pengembangan aplikasi Arthana (Expo, React Native, dan TypeScript). Berlaku untuk developer dan coding agent. Aturan ini wajib diikuti pada kode baru dan bagian kode lama yang diubah. Jangan melakukan refactor di luar ruang lingkup pekerjaan hanya untuk menyeragamkan legacy code.

## 1. Prinsip utama

- Gunakan feature-based Clean Architecture dengan tiga layer: `data`, `domain`, dan `presentation`.
- Utamakan kode sederhana, konsisten, mudah diuji, dan mudah dirawat. Hindari abstraksi spekulatif, duplikasi logika, dan wrapper yang hanya meneruskan pemanggilan tanpa tanggung jawab yang jelas.
- Cari komponen, hook, formatter, repository, use case, dan exception yang sudah tersedia sebelum membuat yang baru.
- Pertahankan kontrak, alur navigasi, kepemilikan data, dan perilaku yang sudah berjalan kecuali memang diminta untuk mengubahnya.
- Jangan menambahkan library atau mengubah konfigurasi native, keamanan, maupun schema tanpa kebutuhan yang konkret. Ikuti versi dependency yang terpasang di proyek.
- Gunakan `auth` sebagai acuan struktur dan penamaan ketika membuat atau merapikan fitur lain.

## 2. Struktur Clean Architecture

```text
src/
├── core/
│   ├── di/
│   ├── errors/
│   ├── i18n/
│   ├── logger/
│   ├── network/
│   ├── storage/
│   ├── theme/
│   └── utils/
├── shared/
│   ├── components/
│   ├── hooks/
│   └── types/
└── features/
    └── <feature>/
        ├── data/
        │   ├── datasources/
        │   ├── models/
        │   ├── repositories/
        │   └── utils/          # Hanya jika ada utilitas khusus data
        ├── domain/
        │   ├── entities/
        │   ├── repositories/
        │   └── usecases/
        └── presentation/
            ├── components/
            ├── controllers/
            ├── hooks/
            ├── screens/
            ├── services/
            ├── store/
            └── utils/
```

Buat subfolder hanya ketika diperlukan. Jangan menambah layer keempat atau folder kosong agar seolah-olah semua fitur memiliki struktur yang lengkap.

### Dependency rule

| Layer        | Boleh mengimpor                                                                            | Dilarang mengimpor                                                                        |
| ------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Domain       | Domain, utilitas murni di `core/utils`, `core/errors`, dan `shared/types`                  | Data, presentation, DI, React, React Native, Zustand, Firebase, SQLite                    |
| Data         | Kontrak dan entity domain, data, infrastruktur core, SDK eksternal                         | Presentation, screen, komponen UI, store UI                                               |
| Presentation | Domain, use case terangkai dari `core/di`, shared UI, dan infrastruktur yang diperlukan UI | Data source, data model, repository implementation, akses langsung database atau Firebase |

Dependency harus mengarah ke domain. `core/di` adalah composition root yang boleh mengimpor kontrak/use case dan repository implementation untuk merangkai dependency. Domain dan data tidak boleh mengimpor composition root.

Interaksi antarfitur dilakukan melalui kontrak domain atau use case yang relevan, bukan dengan mengakses database, implementation, atau state internal fitur lain secara sembarangan. Hindari circular dependency dan barrel export yang membocorkan seluruh layer.

### Domain

- **Entity:** representasi bisnis dalam TypeScript murni; tidak membawa bentuk row SQLite, response API, instance SDK, atau dependency UI.
- **Repository:** interface yang mendefinisikan kemampuan data yang dibutuhkan domain, bukan cara penyimpanannya. Gunakan entity atau tipe domain sebagai input/output.
- **Use case:** berfokus pada satu tindakan atau aturan bisnis. Gunakan dependency melalui parameter/factory dan lempar exception bertipe jika aturan bisnis dilanggar. Jangan membuat use case yang hanya menduplikasi fungsi sederhana tanpa manfaat.
- Gunakan nama operasi yang bermakna, misalnya `signInWithGoogle`, `continueAsGuest`, `saveInitialSetup`, dan `recordTransaction`.
- Domain tidak menangani string lokal i18n, navigasi, alert, izin native, atau loading UI.

### Data

- Data source melakukan I/O: query SQLite, request jaringan, akses SecureStore, atau pemanggilan SDK Firebase. Jangan mengimpor domain langsung dari data source.
- Model merepresentasikan format penyimpanan/transport. Validasi data eksternal sebelum memetakannya; jangan menganggap respons API selalu benar.
- Mapper mengubah model menjadi entity dan sebaliknya ketika diperlukan. Mapper dapat ditempatkan di file model untuk transformasi yang singkat dan spesifik.
- Repository implementation memenuhi kontrak domain, memanggil data source, mengubah model menjadi entity, dan menormalisasi exception dari infrastruktur.
- Jangan mengembalikan raw SQL row, Firebase user, ID token, atau respons HTTP kepada presentation.

Batas import antar-layer dan penggunaan HeroUI diperiksa oleh ESLint. Gunakan public API presentation untuk akses state lintas fitur; jangan mengimpor repository implementation dari screen.

### Presentation

- Screen/component fokus merender UI, mengelola interaksi, dan navigasi.
- Gunakan controller/hook untuk mengorkestrasi aksi UI, status loading, dan pemanggilan use case. Aturan bisnis tetap di domain.
- Zustand digunakan untuk state UI/session dan cache data yang telah dimuat. Store tidak boleh menjadi tempat SQL, Firebase, atau perhitungan bisnis utama.
- Gunakan selector Zustand yang spesifik; hindari subscribe ke seluruh store jika hanya membutuhkan satu properti.
- Sediakan loading, empty, error, dan success state sesuai kebutuhan. Cegah pemanggilan ganda saat operasi sedang berjalan.
- Untuk fitur terkait profil, reset cache dan state milik profil lama sebelum menampilkan data profil yang baru.

## 3. Penamaan file dan simbol

Gunakan nama berbahasa Inggris untuk kode, identifier, tabel, dan key error. Isi dokumentasi serta copy UI boleh menggunakan bahasa Indonesia sesuai konteks.

| Jenis                     | Nama file                             | Simbol                                |
| ------------------------- | ------------------------------------- | ------------------------------------- |
| Entity                    | `local-profile-entity.ts`             | `LocalProfileEntity`                  |
| Model                     | `local-profile-model.ts`              | `LocalProfileModel`                   |
| Repository contract       | `local-profile-repository.ts`         | `LocalProfileRepository`              |
| Repository implementation | `local-profile-repository-impl.ts`    | `localProfileRepositoryImpl`          |
| Data source               | `sqlite-profile-datasource.ts`        | `getLocalProfile`, `saveGuestProfile` |
| Data source native        | `google-auth-datasource.native.ts`    | `googleAuthDataSource`                |
| Use case                  | `sign-in-with-google-usecase.ts`      | `createSignInWithGoogleUseCase`       |
| Controller                | `session-controller.ts`               | `loginWithGoogle`                     |
| Service                   | `session-profile-lifecycle.ts`        | `hydrateProfile`                      |
| Store                     | `session-store.ts`                    | `useSessionStore`                     |
| Screen/component          | `AuthScreen.tsx`, `ArthanaButton.tsx` | `AuthScreen`, `ArthanaButton`         |
| Hook                      | `useResponsive.ts`                    | `useResponsive`                       |
| Utilitas                  | `auth-error-message.ts`               | `getAuthErrorMessageKey`              |
| Migration                 | `NNN-deskripsi.ts`                    | `migrateDeskripsi`                    |
| Expo Router               | `auth/index.tsx`, `[id]/index.tsx`    | default export route                  |

Aturan:

- Nama fitur dan folder memakai kebab-case, termasuk `datasources`, `entities`, `repositories`, `usecases`, dan `store` secara konsisten.
- File non-UI baru memakai kebab-case, kecuali hook yang mengikuti konvensi `useXxx.ts` dan file khusus framework.
- PascalCase untuk nama type/interface/class serta React component; camelCase untuk nilai/fungsi/variabel; UPPER_SNAKE_CASE untuk konstanta tetap jika sesuai; snake_case untuk kolom database.
- Satu file per entity, model, repository contract, repository implementation, atau use case utama. Helper privat yang erat terkait boleh berada pada file yang sama.
- Nama repository implementation wajib memakai stem yang sama dengan kontrak dan suffix `-impl`. Jangan menambahkan nama teknologi pada kontrak domain.
- Nama entity dan model harus sejalan untuk konsep yang sama. Keduanya tidak harus memiliki properti identik; jangan memakai alias untuk menyamarkan object SDK atau row SQL sebagai entity.
- Gunakan `.native.ts` atau ekstensi platform saat implementasi memang berbeda. Pertahankan kontrak ekspor yang sama dengan fallback.
- Gunakan named export, kecuali Expo Router atau framework mengharuskan default export. Gunakan `index.ts` sebagai public API/factory yang jelas, bukan barrel di setiap folder.
- Jangan mengikuti nama file lama yang tidak konsisten sebagai pola baru. Migrasikan nama legacy saat file tersebut direfactor, dan perbarui seluruh import yang terdampak.

Contoh pasangan data dan domain:

```text
domain/entities/local-profile-entity.ts
data/models/local-profile-model.ts

domain/repositories/local-profile-repository.ts
data/repositories/local-profile-repository-impl.ts
```

```ts
// Domain
export interface LocalProfileEntity {
  id: string;
  displayName: string | null;
  onboarded: boolean;
}

// Data (contoh sebagian field)
export interface LocalProfileModel {
  id: string;
  display_name: string | null;
  onboarded: 0 | 1;
}

export function toLocalProfileEntity(model: LocalProfileModel): LocalProfileEntity {
  return {
    id: model.id,
    displayName: model.display_name,
    onboarded: model.onboarded === 1,
  };
}
```

Gunakan model terpisah jika ada perbedaan format, validasi, atau batas I/O. Jangan membuat mapper identitas yang tidak memiliki manfaat hanya demi struktur folder.

## 4. TypeScript dan code style

- `strict: true` wajib dipertahankan. Jangan menggunakan `any`, `@ts-ignore`, double assertion, atau non-null assertion untuk menyembunyikan bug tipe. Gunakan `unknown` + narrowing untuk data eksternal dan error.
- Tulis parameter, return type, dan kontrak public secara jelas. Manfaatkan type inference untuk variabel lokal yang mudah dipahami.
- Gunakan `import type` untuk import tipe. Gunakan `@/core/...`, `@/features/...`, atau `@/shared/...` untuk lintas modul dan relative import untuk file terkait dalam satu fitur. Alias lama yang sudah ada tetap valid.
- Utamakan `const`, early return, fungsi kecil, dan tipe union untuk state yang saling eksklusif. Gunakan async/await untuk alur asynchronous.
- Jangan memakai nilai magic yang bermakna bisnis. Pindahkan aturan/konstanta ke layer yang sesuai, tetapi jangan membuat konstanta untuk setiap nilai trivial.
- Menulis `void promise` tidak berarti error tertangani. Pastikan rejection ditangkap, dilempar ke caller yang bertanggung jawab, atau sengaja diabaikan sebagai operasi best effort dengan alasan yang jelas.
- Komentar menjelaskan alasan, invariant, edge case, risiko, atau workaround yang tidak terlihat dari kode. Hindari komentar narasi baris per baris, banner, dan TODO tanpa tindakan spesifik.
- Ikuti `.prettierrc.json`: 2 spasi, double quote, semicolon, trailing comma `es5`, print width 100, line ending LF. Ikuti ESLint Expo yang dikonfigurasi dalam proyek; jangan mematikan rule tanpa alasan teknis.

## 5. Exception dan Failure

Gunakan foundation yang tersedia di [`src/core/errors`](../src/core/errors/). Jangan membuat ulang kelas exception generik pada setiap fitur.

| Exception                 | Kapan digunakan                                  |
| ------------------------- | ------------------------------------------------ |
| `AuthenticationException` | Autentikasi, token, atau sesi tidak valid        |
| `ConfigurationException`  | Konfigurasi client atau SDK tidak tersedia       |
| `ConflictException`       | Konflik pemetaan akun, kepemilikan, atau operasi |
| `DatabaseException`       | Query, transaksi, atau inisialisasi SQLite gagal |
| `NetworkException`        | Gangguan koneksi atau timeout                    |
| `NotFoundException`       | Resource yang wajib ada tidak ditemukan          |
| `ServerException`         | HTTP/server gagal atau response tidak valid      |
| `StorageException`        | Akses penyimpanan (misalnya SecureStore) gagal   |
| `ValidationException`     | Input atau aturan bisnis tidak valid             |
| `UnexpectedException`     | Error yang tidak dapat diklasifikasikan          |

- Gunakan kode error stabil dalam kebab-case yang menggambarkan kegagalan, bukan teks terjemahan. Contoh: `profile-database-failed`, `network-unavailable`, `setup-incomplete`.
- Gunakan `withException` atau `normalizeException` di batas infrastruktur untuk mengubah error SDK menjadi exception aplikasi. Jangan membungkus ulang `AppException` yang sudah bertipe. Simpan `cause` untuk diagnosis internal tanpa mengeksposnya ke UI.
- Gunakan `toFailure(error)` di presentation atau output port yang perlu mengirim status kegagalan aman. `AppFailure` hanya berisi `kind` dan `code`.
- Gunakan kode exception untuk memilih pesan melalui mapper i18n (contoh: [`auth-error-message.ts`](../src/features/auth/presentation/utils/auth-error-message.ts)), bukan membandingkan `error.message`.
- Jangan memakai `throw new Error(...)` pada kode fitur baru jika exception yang sesuai tersedia. Error dari library atau kode legacy dinormalisasi pada boundary.
- Jangan menelan error lalu melaporkan sukses. Bedakan hasil tanpa data yang sah, pembatalan pengguna, dan kegagalan. Pembatalan Google Sign-In bukan exception.
- Pada operasi best effort yang boleh gagal tanpa mengubah hasil utama, catat status yang aman jika berguna. Jangan menganggap seluruh proses berhasil ketika operasi yang wajib ternyata gagal.

Contoh validasi domain:

```ts
import { ValidationException } from "@/core/errors";

if (amount <= 0) {
  throw new ValidationException("invalid-amount", "Amount must be positive.");
}
```

Contoh repository (data source sudah tersedia):

```ts
import { DatabaseException, withException } from "@/core/errors";

return withException(
  () => dataSource.load(),
  (cause) => new DatabaseException("load-failed", undefined, cause)
);
```

Contoh presentation (mapper milik fitur terkait):

```ts
import { toFailure } from "@/core/errors";

try {
  await loginWithGoogle(confirm);
} catch (error) {
  const failure = toFailure(error);
  setError(t(getAuthErrorMessageKey(failure, "google")));
}
```

## 6. SQLite, penyimpanan, dan data finansial

- Gunakan infrastruktur [`core/storage/database.ts`](../src/core/storage/database.ts) dan repository/data source yang sudah ada. Jangan membuka koneksi SQLite tidak terkelola dari screen, store, atau use case.
- Gunakan `getProfileDatabase` atau `withProfileTransaction` untuk data milik pengguna. Semua query, join, update, dan delete terkait profil harus dibatasi ke `user_id` yang benar, termasuk lookup berdasarkan ID.
- Gunakan `withDatabaseTransaction` untuk perubahan global atau sesi yang memerlukan atomicity; gunakan transaction yang sama untuk perubahan yang harus berhasil atau gagal bersama. Jangan melakukan request jaringan di dalam transaksi SQL.
- Gunakan parameter binding untuk nilai SQL. Jangan membangun SQL dari input pengguna melalui interpolasi string.
- Pertahankan foreign key, constraint kepemilikan, dan satu UUID pemilik data lokal. Jangan melewati validasi agar perubahan bisa disimpan.
- Perubahan skema wajib memakai migration bernomor berurutan dan didaftarkan pada `core/storage/migrations/index.ts`. Skema awal development telah dikonsolidasikan ke `001-initial-schema.ts`; migrasi `002-normalize-finance.ts` memindahkan snapshot finansial lama ke tabel relasional tanpa menghapus profil. Migrasi 003 membatasi `users` menjadi satu profil dan menghapus tabel `local_session`; database dengan beberapa profil ditolak tanpa menghapus data. Setelah skema dirilis, jangan mengedit migration lama; tambahkan migration baru dan verifikasi upgrade serta rollback.
- Jangan menghapus database atau data Guest untuk memperbaiki masalah development tanpa persetujuan. Pastikan perubahan skema menjaga data sebelumnya.
- Simpan uang dalam integer rupiah, bukan string hasil format atau floating point pecahan uang. Validasi angka sesuai aturan domain, termasuk batas, saldo, dan pembulatan sebelum menyimpan. Format di presentation dengan `core/utils/currency.ts`.
- Simpan tanggal menurut semantik domain: tanggal transaksi kalender berbeda dengan timestamp teknis. Gunakan format yang konsisten dengan schema dan jangan menggeser tanggal lokal tanpa sengaja.
- Gunakan SecureStore hanya untuk kebutuhan data sensitif yang sesuai. Profil lokal, koneksi Google dan kelengkapan onboarding ditentukan dari SQLite serta identitas native; jangan menyimpannya ulang sebagai flag.
- Simpan saldo terkini di `pockets.balance_rp`, dana tersisih tanpa target di `reserved_savings_rp`, serta riwayat di tabel ledger. Gunakan satu transaksi atomik untuk mutasi terkait saldo, transaksi, kontribusi, Goals, dan metadata kantong. Jangan simpan snapshot JSON kedua atau salinan persisten di Zustand.
- Buat folder layer hanya ketika ada implementasi; jangan membuat placeholder `.gitkeep`. Gunakan `<feature>-repository-impl.ts`, kontrak domain, model data, serta mapper eksplisit bila bentuk penyimpanan berbeda.
- Saat data yang persisten berubah, perbarui cache setelah operasi berhasil. Hindari state duplikat yang dapat membuat dashboard, transaksi, Goals, dan detail kantong menampilkan nominal berbeda.

## 7. Autentikasi dan privasi

- Satu instalasi memiliki satu profil lokal. Guest merupakan status tanpa identitas Google yang terverifikasi, bukan profil finansial kedua. Firebase digunakan untuk identitas Google; UUID lokal selalu menjadi pemilik data finansial.
- Penautan Google harus mempertahankan UUID, nama panggilan, onboarding, dan data finansial yang sudah ada. Pemutusan koneksi eksplisit mengosongkan `users.firebase_uid` dan `firebase_linked_at` tanpa menghapus data lokal. Setelah unlink lokal, akhiri sesi Firebase; jika sign-out native gagal, akses fitur Google tetap dinonaktifkan, tampilkan peringatan, dan izinkan retry dari aksi putus koneksi yang sama.
- Pisahkan status profil lokal, observasi identitas Google, serta operasi autentikasi di presentation. Use case mengembalikan entity atau exception tanpa mengontrol loading, Zustand, navigasi, dan cache. Kembali dari onboarding adalah navigasi, bukan logout.
- Gagal membaca profil/keuangan saat pemulihan memerlukan recovery; kegagalan tulis opsional yang tidak mengubah profil aktif ditangani lewat toast tanpa menghapus cache.
- Pulihkan profil dan cache finansial dari SQLite tanpa menunggu Firebase. Ketika SDK Google tidak tersedia atau identitas tidak cocok, pertahankan UID tersimpan dan akses profil lokal, tetapi nonaktifkan fitur khusus Google.
- Simpan UID Google terverifikasi langsung pada `users.firebase_uid` (unik dan nullable) dalam transaksi SQLite. Jangan menautkan identitas native secara otomatis ketika UID tidak cocok, atau menimpa koneksi Google yang belum diputus.
- Gunakan guard sesi UI dan verifikasi identitas untuk fitur Google. Saat pemutusan koneksi terjadi, jangan tampilkan foto atau akses fitur Google lama. Pengunci aplikasi yang kelak fungsional tetap harus berlaku setelah koneksi Google diputus.
- Jangan mencatat token, credential, PIN, informasi transaksi pribadi, payload mentah, atau SQL yang memuat data pengguna. Gunakan logger di `core/logger/logger.ts` dengan metadata yang aman.
- Jangan menaruh service account private key, password, access token, atau secret di source code, dokumentasi, maupun Git.
- Jangan mengubah application ID, URL scheme, konfigurasi signing, Firebase, atau security rules tanpa kebutuhan dan verifikasi yang jelas. Jangan mengklaim PIN, biometrik, atau backup berfungsi jika masih sebatas UI slicing.
- Hubungkan Google, putuskan koneksi, pemulihan sesi offline, dan hubungkan kembali akun harus tetap diuji saat logika Auth berubah.

## 8. UI, navigasi, dan localization

- Gunakan Expo Router dengan screen pada `app/<route>/index.tsx`; gunakan folder `[id]/index.tsx` untuk route dinamis, dan `_layout.tsx` untuk layout/guard. File route hanya menjadi entry point/navigation wrapper; implementasi screen ada di feature presentation.
- Gunakan komponen bersama dari `@/shared/components/ui` dan `@/shared/components/layout`, terutama `ArthanaButton`, `ArthanaTextField`, `ArthanaCurrencyField`, `ArthanaDialog`, `BodyWrapper`, dan `AppBarWrapper` sesuai kebutuhan.
- Screen dan komponen fitur serta route app tidak boleh mengimpor komponen visual HeroUI Native secara langsung. Gunakan `ArthanaCard` / `ArthanaSurface`, `ArthanaFormField`, `ArthanaScrollShadow`, `ArthanaSpinner`, `ArthanaSwitch`, dan `ArthanaActionMenu` sesuai kebutuhan; gunakan slot publik seperti `ArthanaButton.Label` dan `ArthanaChip.Label`.
- ESLint menerapkan batas impor tersebut. Hook, utilitas, dan impor type-only HeroUI diperbolehkan; provider di `app/_layout.tsx` serta slider hue khusus di `PocketIconColorPicker.tsx` adalah pengecualian terbatas. Jangan menambah pengecualian umum untuk menghindari wrapper.
- Wrapper shared harus mempertahankan props, ref, struktur native, portal, keyboard handling, dan gesture yang relevan; jangan menambah View pembungkus pada komponen scroll/gesture hanya untuk membungkus library.
- Gunakan foundation sesuai anatomi: `ArthanaIconButton` untuk aksi ikon, `ArthanaChoiceChip` untuk pilihan, `ArthanaListRow` untuk row, `ArthanaProgressTrack` untuk progress, `ArthanaFieldLayout` / `ArthanaFieldTrigger` untuk field pemilih, dan `ArthanaActionGroup` untuk susunan aksi. Gunakan slot dan variant yang sudah tersedia sebelum menambah wrapper.
- `ArthanaTextField` dan `ArthanaCurrencyField` berbagi input-group internal; pertahankan jalur editing teks dan nominal terformat yang berbeda. Untuk keypad dan aksi footer nominal, gunakan `ArthanaKeypadKey` dan `ArthanaCurrencyActions`.
- Samakan konten header dan lifecycle modal antar sheet bila perilakunya sama, tetapi jangan menyatukan renderer native, modal form, dan tablet side sheet secara paksa. Pertahankan tanggung jawab scroll, gesture, keyboard, safe area, dan dismissal pada renderer masing-masing.
- Gunakan `ArthanaSectionHeader`, token typography bersama, dan `ArthanaLoadingContent` untuk pola tampilan berulang; ekstrak helper privat bila hanya dipakai di dalam satu widget.
- Gunakan `useArthanaToast().show({ variant, title, description })` untuk umpan balik sementara, termasuk success dan error. Untuk kegagalan yang memblokir sesi, pertahankan layar pemulihan; dialog tetap digunakan untuk tindakan yang membutuhkan keputusan.
- Ikuti HeroUI Native, Uniwind, token tema, serta pola layout Arthana yang sudah ada. Jangan menulis ulang komponen serupa dengan style hardcoded tanpa alasan.
- Gunakan `useResponsive` untuk layout tablet yang sudah ditetapkan. Periksa viewport mobile, tablet landscape, orientasi, safe area, keyboard, dan ruang app bar. Jangan mengubah layout mobile saat hanya diminta mengubah tablet.
- Pertahankan dukungan light/dark mode, ukuran target sentuh, label aksesibilitas, peran tombol, dan contrast.
- Semua copy UI baru termasuk error, accessibility label, dan empty state harus memakai i18n. Tambahkan key yang sama pada `core/i18n/locales/id.json` dan `en.json`; gunakan `t()` dengan interpolation/pluralization jika diperlukan.
- Gaya bahasa Arthana: ramah, Gen Z, ringkas, natural, tidak menghakimi. Tetap jelas dan akurat terutama untuk nominal, aksi destruktif, dan keamanan. Hindari klaim yang belum didukung oleh implementasi dan placeholder yang menyamar sebagai data nyata.
- Bedakan data fixture UI slicing dari data produksi. Jangan menambahkan mock fallback yang menutupi error pada fitur yang sudah fungsional.

## 9. Dependency injection

- Rangkai dependency di `core/di/<feature>.ts` atau composition module lintas fitur yang relevan. Gunakan [`auth.ts`](../src/core/di/auth.ts) dan [`finance.ts`](../src/core/di/finance.ts) sebagai contoh.
- Domain menerima interface repository melalui parameter/factory. Hindari instantiate repository konkret di use case atau melakukan service lookup global di domain.
- Presentation memakai use case yang telah dirangkai melalui controller/hook, tidak mengimpor implementasi repository langsung.

## 10. Pengujian dan quality gate

Gunakan Node.js sesuai CI (saat ini Node 26). Untuk sementara, jangan menambahkan tes otomatis atau framework testing tanpa instruksi pengguna.

Jalankan sebelum pekerjaan dinyatakan selesai:

```bash
npm run typecheck
npm run lint
npm run format:check
```

- Verifikasi secara manual logika bisnis baru, mapper, exception/Failure, perubahan schema, dan isolasi profil sesuai cakupan.
- Uji jalur sukses, input invalid, kegagalan yang relevan, cancellation, dan recovery. Untuk operasi data finansial, uji atomicity dan tidak ada kebocoran antarprofil.
- Periksa batas dependency antar-layer melalui code review; jangan melonggarkan aturan untuk meloloskan implementasi yang salah.
- Saat hanya mengedit beberapa file, jalankan Prettier pada file yang berubah terlebih dahulu. Jangan melakukan format ulang seluruh proyek untuk mengatasi baseline yang tidak terkait; laporkan kegagalan yang memang sudah ada.
- Untuk perubahan native/Firebase, uji development build di Android dan iOS yang relevan, bukan hanya Expo Go. JS bundle dan typecheck tidak membuktikan sign-in native berfungsi.
- Untuk perubahan UI, verifikasi di mobile dan tablet serta light/dark mode. Laporkan jika simulator/perangkat belum bisa diperiksa.
- Jangan mengklaim tes atau build berhasil tanpa menjalankannya.

## 11. Checklist sebelum menyelesaikan task / PR

- [ ] Layer dan arah dependency sesuai Clean Architecture; tidak ada screen yang mengakses data source atau repository implementation.
- [ ] Nama file, symbol, pasangan entity/model, dan contract/implementation konsisten.
- [ ] Komponen, use case, utilitas, dan exception yang sudah ada digunakan kembali.
- [ ] Error ditangani dengan exception bertipe dan pesan i18n; tidak ada raw SDK error atau credential yang bocor.
- [ ] Validasi input, transaksi, ownership profil, dan data finansial tetap aman.
- [ ] Tidak ada copy, warna, atau mock data yang menyimpang dari desain/fitur yang diminta.
- [ ] Perubahan terfokus; tidak ada perubahan unrelated, dependency yang tidak diperlukan, atau dead code baru.
- [ ] Typecheck, lint, dan format telah diperiksa sesuai cakupan.
- [ ] Skenario manual dan keterbatasan verifikasi dilaporkan secara jujur.
- [ ] README, PRD, atau ERD diperbarui jika perubahan mengubah kontrak fitur, arsitektur, atau schema yang didokumentasikan.

## Rujukan proyek

- [README dan setup proyek](../README.md)
- [PRD Arthana](arthana-prd.md)
- [ERD dan aturan schema](arthana-erd.md)
- [Verifikasi autentikasi](../README.md#verifikasi-autentikasi)
- [Implementasi Auth sebagai acuan](../src/features/auth/)
- [Foundation exception](../src/core/errors/)

Jika pedoman dan legacy code berbeda, gunakan pedoman ini untuk pekerjaan baru sambil menjaga kompatibilitas. Jika aturan perlu diubah, dokumentasikan alasan dan perubahan aturan tersebut bersama implementasinya.
