# Verifikasi manual autentikasi Arthana (Fase 1–5)

## 1. Periksa kode dan mode tamu

Jalankan dari root project:

```sh
npm run typecheck
npm run test:architecture
npm run test:storage
npm run lint
npm run android
# atau npm run ios
```

Tes penyimpanan memakai SQLite dari Node dan tes use case memakai repository tiruan. Keduanya bukan pengganti tes development build dan Firebase asli.

Gunakan emulator/simulator atau perangkat khusus pengujian. Jangan menghapus data instalasi utama untuk menguji instalasi baru.

1. Buka instalasi baru. Welcome harus muncul tanpa PIN preview.
2. Aktifkan mode pesawat, pilih **Lanjut tanpa akun** atau tombol mulai di Welcome. Pastikan bottom sheet nama panggilan tampil; coba batalkan dan pastikan sesi belum berubah. Periksa posisi tombol Lanjut saat keyboard terbuka. Masukkan nama (input kosong tidak dapat dilanjutkan), lalu selesaikan kuis sampai setup budget.
3. Masukkan pendapatan (misalnya Rp5.000.000), ubah satu alokasi, kemudian isi saldo awal Cash (misalnya Rp750.000). Selesaikan setup. Dashboard dan kantong harus menampilkan hasil input, tanpa transaksi atau Goals contoh.
4. Buat kantong dan subkategori, catat pemasukan/pengeluaran, buat satu Goal, lalu catat setoran yang bisa didanai saldo. Catat saldo dan nominalnya.
5. Tutup paksa Arthana, buka kembali saat offline. Dashboard langsung terbuka tanpa kuis ulang; persona, transaksi, saldo dan Goal tetap sama. Ulangi untuk edit/hapus transaksi dan Goal.
6. Buka Pengaturan → Keluar. Welcome muncul dan tombol kembali tidak membuka Dashboard. Pilih Lanjut tanpa akun lagi. Nama tersimpan sudah terisi; lanjutkan dan pastikan profil lama beserta datanya kembali tanpa setup ulang.
7. Saat keluar, coba buka deep link privat, misalnya `npx uri-scheme open arthana://settings --android` (atau `--ios`). Aplikasi harus menahan akses sampai profil aktif dan onboarding lengkap.

### Uji upgrade instalasi lama

Jika sesi tamu lama belum memiliki nama, aplikasi membuka bottom sheet nama yang wajib diisi; setelah disimpan, profil dan status onboarding yang lama harus tetap digunakan. Jika tersedia development build dengan data sebelum migrasi, catat ID, nama, saldo, ikon dan relasi kategori kantong serta subkategori sebelum membuka versi terbaru. Setelah migrasi, masuk sebagai tamu atau akun yang sesuai dan pastikan data tetap sama. Coba ubah relasi kantong, tutup aplikasi, dan buka kembali; relasi yang dihapus tidak boleh muncul kembali. Jangan uninstall atau clear data. Tes `npm run test:storage` juga menguji migrasi dari skema lama, rollback, serta isolasi profil.

### Periksa SQLite

Gunakan SQLite inspector untuk development build (menu dev tools, jika tersedia), atau buka salinan `arthana.db` dengan SQLite CLI/DB Browser. Jalankan query read-only berikut. Jika mengambil salinan file dari perangkat, gunakan snapshot konsisten atau salin WAL yang terkait saat aplikasi berhenti; jangan menulis database produksi dari inspector.

```sql
PRAGMA user_version;               -- 2
PRAGMA foreign_key_check;          -- tidak ada baris
SELECT id, display_name, active_method_id FROM users;
SELECT user_id FROM local_session; -- satu baris saat masuk, kosong saat keluar
SELECT user_id, firebase_uid FROM account_links;
SELECT user_id, month_start, method_id, planned_income_rp FROM budget_periods;
SELECT user_id, category_id, limit_rp FROM budget_limits;
SELECT id, user_id, name, opening_balance_rp FROM pockets;
SELECT user_id,
       json_array_length(payload, '$.transactions') AS transaction_count,
       json_array_length(payload, '$.goals') AS goal_count
FROM profile_finance;
SELECT user_id, firebase_uid FROM pending_account_links; -- hanya jurnal lama, bukan penautan baru
```

Simpan UUID dari `users.id` untuk dibandingkan setelah login. Saat guest, `account_links` kosong untuk UUID tersebut. Jangan membagikan hasil query yang mengandung UID, nominal atau data finansial.

### Lihat log error Auth

Buka terminal Metro dari root project (development client sudah terpasang):

```sh
npx expo start --dev-client
```

Buka aplikasi, ulangi login Google atau Guest, dan cari log dengan tag `[Auth]`. Jika log console tidak diteruskan ke Metro, tekan `j` untuk membuka React Native DevTools, lalu lihat Console. Pada perangkat Android yang tersambung melalui ADB, terminal terpisah juga dapat digunakan:

```sh
adb logcat -s ReactNativeJS:V | grep -F '[Auth]'
```

Contoh log diagnostik (bukan hasil perangkat):

```text
[Auth] sign-in-with-google {"exception":"ConfigurationException","kind":"configuration","code":"google-sdk-unavailable","sdkCode":"10"}
```

Log memuat kode operasi dan exception, serta kode SDK/native atau status HTTP jika tersedia. Pesan SDK mentah, token, payload, SQL, dan data profil tidak dicatat. Untuk UI, tetap gunakan pesan terjemahan dari Failure, bukan log teknis. Jika hasilnya `google-client-id-invalid`, cek OAuth Web Client ID; jika `sdkCode: "10"`, cek konfigurasi Google Sign-In Android termasuk package dan sertifikat SHA-1 build. Penautan akun sekarang menggunakan SQLite; error lama `account-service-failed` dari endpoint pemetaan seharusnya tidak muncul lagi.

## 2. Selesaikan konfigurasi Google

Kedua SDK native sudah tercatat pada dependensi proyek; jalankan instalasi dependency sebelum build native. Platform web menggunakan fallback tanpa SDK native. Jika development client lama belum memuat SDK, alur guest masih dapat digunakan selama aplikasi berhasil boot. Konfigurasi OAuth Android dan iOS lokal perlu diverifikasi dan development client perlu dibangun ulang.

1. Jika SDK belum terpasang, dari root proyek instal SDK yang diperlukan.

   ```sh
   npm run setup:google-auth
   ```

   Skrip memasang `@react-native-firebase/auth@27.2.0` dan `@react-native-google-signin/google-signin@^16`. Edisi gratis memakai Google Sign-In Android lama. Verifikasi kompatibilitas di RN 0.88/Expo 58; pemilihan SDK jangka panjang bisa ditinjau terpisah.

2. Di [Firebase Console Arthana](https://console.firebase.google.com/project/arthana-f0a25/authentication/providers), aktifkan Google di Authentication → Sign-in method, pilih email dukungan. Pastikan aplikasi Android/iOS terdaftar dengan identifier `com.arthana.app`.
3. Tambahkan SHA-1 sertifikat Android yang sesuai dengan build (debug, EAS, dan Play App Signing ketika memakai distribusi Play). Untuk debug, jalankan `cd android && ./gradlew signingReport` dari project yang sudah memiliki folder native Android.
4. Unduh ulang `google-services.json` dan `GoogleService-Info.plist` dari Firebase Console. Gunakan path/config EAS yang sudah ada. Pastikan Android memiliki OAuth Web Client ID (client type 3) dan plist iOS memiliki `CLIENT_ID` serta `REVERSED_CLIENT_ID`.
5. Konfigurasi aplikasi mendeteksi Web Client ID dari berkas Android. Jika belum terdeteksi, set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` ke OAuth Web Client ID proyek yang sama. Jangan memasukkan client secret ke konfigurasi publik.
6. Firebase Authentication merupakan satu-satunya layanan yang diperlukan untuk Google Sign-In. Pemetaan UID ada di SQLite; jangan lakukan deployment Cloud Functions atau menyiapkan Firestore untuk Auth.
7. Jika konfigurasi OAuth atau plugin native berubah, bangun ulang aplikasi.

   ```sh
   npx expo prebuild
   npm run android
   # pada macOS: npm run ios
   ```

   Jika development build sudah bisa memilih akun dan masuk melalui Firebase Auth, perubahan pemetaan lokal saja cukup dengan reload Metro. Jangan uninstall atau clear data karena catatan keuangan tersimpan di SQLite.

   Periksa hasil prebuild; hindari `--clean` kecuali memang ingin meregenerasi seluruh folder native. Pastikan konfigurasi kredensial baru juga tersedia pada EAS.

## 3. Uji Google dan penautan setelah konfigurasi tersedia

| Skenario                                                    | Hasil yang harus diperoleh                                                                                                                              |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Batal pada pemilih Google                                   | Tetap pada layar atau sesi semula, tidak ada tautan baru.                                                                                               |
| Tamu dengan data → Profil/Pengaturan → Google baru → setuju | Nama dan foto Google (jika tersedia) muncul; UUID, persona, saldo, transaksi, Goals dan alokasi tetap sama. Satu baris account_links tercatat.          |
| Tamu menautkan akun yang sudah memiliki UUID lain → batal   | Tetap tamu, tidak ada data tamu dipindahkan.                                                                                                            |
| Tamu menautkan akun yang sudah terdaftar → pindah           | Hanya data profil Google muncul. Profil tamu tetap terpisah dan dapat diakses kembali setelah keluar.                                                   |
| Google A → keluar → tamu → Google B                         | Nama, data dan riwayat navigasi A tidak bocor ke profil B; UUID dan data masing-masing berbeda.                                                         |
| Google yang sudah login → tutup paksa → offline             | Sesi native dan UID tautan SQLite yang cocok membuka kembali profilnya. Login baru offline gagal dengan pesan yang sesuai.                              |
| Kill aplikasi saat transaksi penautan                       | Transaksi SQLite selesai seluruhnya atau rollback. Login ulang memakai tautan yang sudah tersimpan atau melakukan penautan baru; tidak ada jurnal baru. |
| Perangkat baru → Google A                                   | Firebase UID tetap sama, tetapi UUID profil lokal bisa berbeda. Onboarding baru diperlukan jika belum ada data; data finansial tidak otomatis diunduh.  |
| Masuk kembali ke akun Google yang sebelumnya telah logout   | Profil lokal terkait UID tersebut dimuat lagi, tanpa setup ulang jika telah lengkap.                                                                    |

Jika sebelumnya mengalami error HTTP 404 setelah memilih Google, ulangi login dengan akun Google yang sama agar jurnal lama terkait UID tersebut dapat dipulihkan. Jangan hapus tabel atau data aplikasi. Untuk avatar, periksa Dashboard (termasuk header saat scroll), Profil, dan Pengaturan. Saat logout, berganti akun, menjadi tamu, atau foto tidak dapat dimuat, avatar lama tidak boleh tampil. Jalankan skenario di Android dan iOS sebelum rilis.

## Batas implementasi saat ini

- Google Sign-In masih perlu diuji end-to-end pada development build dengan konfigurasi OAuth yang valid. Tidak perlu Firestore atau callable function. Tidak ada deployment, penghapusan resource cloud, atau perubahan billing yang dilakukan saat menulis kode.
- Data transaksi dan Goals persisten dalam snapshot JSON `profile_finance` per profil. Normalisasi penuh tabel sesuai ERD dan migrasi referensi finansial masih pekerjaan lanjutan.
- Pemulihan sesi lokal tidak berarti backup lintas perangkat. PIN, biometrik, dan Google Drive masih fitur tahap berikutnya.
