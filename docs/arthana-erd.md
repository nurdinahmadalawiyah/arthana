# ERD Arthana

Rancangan Fase 1 mencakup 14 tabel logis untuk akun, kuis, anggaran, transaksi, dan Goals. Dashboard serta Arthana Pulse menghitung ringkasan dari data tersebut. Fase 2 menambahkan Gold Vault dan target emas. SQLite versi 2 menyimpan profil lokal, tautan identitas, kategori, kantong, relasi kategori, subkategori pengeluaran, periode budget, limit, dan snapshot finansial per profil. [README](../README.md) · [PRD](arthana-prd.md) · [Skema SQLite saat ini](../src/core/storage/database.ts)

## Sumber data Fase 1

| Data                                                                            | Sumber utama                                                     | Pemakaian di perangkat                                                                                  |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `USERS`                                                                         | SQLite untuk UUID profil lokal, nama tampilan, dan metode aktif. | Simpan profil lokal dengan UUID yang sama saat akun ditautkan.                                          |
| `ACCOUNT_LINKS`                                                                 | SQLite, berdasarkan identitas Firebase Auth                      | Gunakan Firebase UID yang terautentikasi untuk memilih UUID profil lokal.                               |
| `QUIZ_CONFIG_VERSIONS`                                                          | Backend konten                                                   | Simpan salinan paket terbit terakhir yang kompatibel di SQLite. Paket bawaan tersedia sejak instalasi.  |
| `BUDGETING_METHODS`, `BUDGET_TEMPLATE_ITEMS`                                    | Katalog bawaan aplikasi                                          | Isi tabel referensi SQLite dari katalog. Backend kuis memvalidasi ID metode terhadap katalog yang sama. |
| `BUDGET_PERIODS`, `BUDGET_CATEGORIES`, `BUDGET_LIMITS`, `EXPENSE_SUBCATEGORIES` | SQLite                                                           | Simpan rencana bulanan, kategori pribadi, dan subkategori per profil.                                   |
| `POCKETS`, `POCKET_CATEGORIES`, `TRANSACTIONS`                                  | SQLite                                                           | Hitung saldo dari saldo awal dan transaksi milik profil aktif.                                          |
| `GOALS`, `FUND_RESERVATION_MOVEMENTS`                                           | SQLite                                                           | Hitung dana tersisih per kantong dan progres per target.                                                |
| Penanda onboarding                                                              | SecureStore per UUID di perangkat                                | Cocokkan dengan data setup di SQLite saat membuka profil.                                               |

SQLite menegakkan foreign key identitas dan data keuangan ke profil lokal. Login di perangkat lain memulihkan identitas Google yang sama, tetapi UUID profil lokal dapat berbeda. Riwayat keuangan Fase 1 tetap dikelola di SQLite; pemulihan di perangkat lain memerlukan cadangan opsional Google Drive dan konfirmasi pengguna sesuai [PRD](arthana-prd.md#48-akun-keamanan-dan-backup-data).

Nominal memakai Rupiah bulat. `month_start` dan `occurred_on` memakai tanggal kalender lokal. Simpan waktu kejadian sistem dalam UTC. Isi `created_at` dan `updated_at` dengan waktu yang sama saat membuat baris. Saat isi baris berubah, perbarui `updated_at` dalam transaksi yang sama. Salinan lokal paket kuis mempertahankan waktu dari backend.

## Akun Google dan profil tamu

```mermaid
erDiagram
    direction TB

    USERS ||--o| ACCOUNT_LINKS : menautkan
    BUDGETING_METHODS |o..o{ USERS : dipilih_oleh

    USERS {
        text id PK "UUID Arthana"
        text display_name "Nama panggilan tamu atau nama Google"
        text active_method_id FK "Opsional sebelum setup"
        datetime created_at
        datetime updated_at
    }

    ACCOUNT_LINKS {
        text user_id PK, FK "UUID profil lokal"
        text firebase_uid UK "Firebase Auth UID"
        datetime linked_at
    }
```

| Alur                                                         | Perubahan data                                                                                                                                                         |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lanjut sebagai tamu                                          | Buat atau gunakan kembali `USERS` dengan UUID lokal dan isi `display_name` dari nama panggilan. UUID tetap menjadi pemilik budget, kantong, transaksi, dan Goals.      |
| Masuk dengan Google untuk pertama kali                       | Buat profil beserta `ACCOUNT_LINKS`. Jika pengguna menghubungkan sesi tamu yang aktif, gunakan UUID profil tamu supaya data finansial tetap terhubung.                 |
| Masuk kembali dengan Google                                  | Temukan `USERS.id` melalui `account_links.firebase_uid`.                                                                                                               |
| Tamu memilih akun Google yang sudah terhubung ke profil lain | Buka profil yang sudah terhubung dan pertahankan data tamu secara lokal. Bila tersedia, tawarkan impor data tamu sebagai tindakan terpisah dengan konfirmasi pengguna. |

- Profil tamu memakai UUID lokal. Saat menautkan Google, periksa kepemilikan profil dan keunikan Firebase UID di SQLite. Jika UID sudah tertaut pada perangkat ini, gunakan UUID profil yang sudah tersimpan.
- Firebase Authentication memverifikasi credential Google. Simpan UID Firebase yang terautentikasi sebagai `firebase_uid` (bukan email atau Google `sub`). Penautan, perubahan nama profil dan penunjuk `local_session` disimpan atomik dalam satu transaksi.
- `pending_account_links` dipertahankan untuk pemulihan jurnal versi sebelumnya oleh UID yang sesuai, bukan untuk penautan baru. Tidak diperlukan Cloud Functions ataupun Firestore untuk Auth.

### Status onboarding di SecureStore

Gunakan kunci `has_onboarded.<user_id>` dengan UUID profil aktif, misalnya `has_onboarded.7d78b9ab-5dc4-4719-8bea-9f086b54df10`. Saat beralih dari kunci global lama `has_onboarded`, tentukan status setiap profil dari data setup miliknya.

1. Simpan metode aktif, periode pertama, kategori, limit, dan kantong Cash beserta saldo awal dalam satu transaksi SQLite. Setelah commit berhasil, tulis nilai `"1"` ke SecureStore.
2. Saat membuka profil, verifikasi bahwa metode aktif, setidaknya satu periode dengan limit, dan setidaknya satu kantong sudah tersimpan untuk UUID itu. Riwayat periode dan kantong yang diarsipkan tetap menjadi bukti setup. Jika lengkap, buka dashboard dan pulihkan penanda yang hilang. Pergantian bulan mengikuti aturan periode baru.
3. Jika pembacaan SQLite berhasil dan setup belum lengkap, hapus penanda usang untuk UUID itu dan lanjutkan setup. Jika pembacaan gagal, coba lagi sebelum mengubah penanda atau membuat data.
4. Saat berganti profil, baca kunci UUID yang baru. Saat menghapus profil lokal, hapus juga kuncinya. Tamu yang menautkan Google dengan UUID yang sama tetap memakai kunci yang sama.

Pemeriksaan ini menangani penulisan SecureStore yang gagal setelah commit dan perbedaan perilaku penyimpanan setelah instalasi ulang di Android dan iOS. [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/#data-persistence)

## Kuis, profil finansial, dan Smart Templates

```mermaid
erDiagram
    direction TB

    BUDGETING_METHODS |o..o{ USERS : dipilih_oleh
    BUDGETING_METHODS ||..|{ BUDGET_TEMPLATE_ITEMS : menyediakan
    BUDGET_TEMPLATE_ITEMS |o..o{ BUDGET_CATEGORIES : menjadi_asal
    USERS ||..o{ BUDGET_PERIODS : merencanakan
    BUDGETING_METHODS ||..o{ BUDGET_PERIODS : mendasari

    BUDGETING_METHODS {
        text id PK
        text name
        datetime created_at
        datetime updated_at
    }

    BUDGET_TEMPLATE_ITEMS {
        text id PK "ID stabil lintas revisi"
        text method_id FK
        integer position
        text category_name
        text category_kind "spending, saving, investing"
        integer percentage_bps "5000 = 50 persen"
        datetime created_at
        datetime updated_at
        datetime archived_at
    }

    BUDGET_PERIODS {
        text id PK
        text user_id FK
        text method_id FK
        date month_start
        integer planned_income_rp
        datetime created_at
        datetime updated_at
    }

    QUIZ_CONFIG_VERSIONS {
        integer version PK
        integer schema_version
        json content_json
        datetime created_at
        datetime updated_at
        datetime published_at "Kosong selama draf"
    }
```

### Asal dan urutan kategori

- Setiap item template memiliki ID permanen. Terapkan indeks unik pada `(method_id, position) WHERE archived_at IS NULL`. Jumlah `percentage_bps` item aktif setiap metode harus 10.000. Jika metode atau jenis alokasi berubah, arsipkan item lama dan gunakan ID baru.
- Tetapkan `BUDGET_CATEGORIES.template_item_id REFERENCES BUDGET_TEMPLATE_ITEMS(id)`. Untuk kategori bawaan, salin nama dan jenis dari template, isi `sort_order` dari `position`, dan ambil `icon_name` dari [katalog ikon](../src/features/budget/presentation/budgetCategoryIcons.ts). Untuk kategori buatan pengguna, isi `template_item_id` dengan `NULL`. Saat pengguna mengubah nama, ikon, atau urutan, pertahankan ID kategori dan asalnya. Urutkan tampilan dengan `sort_order, id`.
- Saat menerapkan template, cari kategori aktif berdasarkan `(user_id, template_item_id)`. Gunakan kembali kategori yang ditemukan beserta personalisasinya. Buat kategori baru jika belum ada. Pertahankan `kind` kategori yang sudah dipakai agar riwayat limit belanja tetap konsisten.

### Pembentukan budget bulanan

Gunakan tanggal pertama bulan untuk `month_start`. Terapkan `UNIQUE(user_id, month_start)`. Saat profil dibuka, cari periode bulan berjalan terlebih dahulu. Jika sudah ada, gunakan metode dan alokasi periode itu. Saat membuat periode baru, ambil metode pilihan dari `USERS.active_method_id` dan simpan di `BUDGET_PERIODS.method_id`.

| Kondisi saat periode belum ada         | Rencana pemasukan dan limit awal                                                                                                                                                    |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup pertama                          | Gunakan pemasukan yang dimasukkan dan persentase metode pilihan. Simpan nominal akhir setelah pengguna mengonfirmasi preview.                                                       |
| Metode sama dengan periode terakhir    | Salin rencana pemasukan dan nominal limit terakhir, termasuk kategori pribadi yang masih aktif. Pakai periode terakhir sebelum bulan tujuan meski pengguna melewati beberapa bulan. |
| Pemasukan rencana berubah, metode sama | Sesuaikan nominal secara proporsional terhadap alokasi terakhir. Misalnya, limit Rp2 juta dari Rp8 juta menjadi Rp2,5 juta dari Rp10 juta.                                          |
| Pengguna mengganti metode              | Terapkan template metode baru mulai periode berikutnya. Gunakan pemasukan rencana terakhir kecuali pengguna mengubahnya.                                                            |

Untuk pembagian proporsional, gunakan bobot `limit_rp` terakhir dibagi jumlah seluruh limit periode tersebut. Bulatkan batas kumulatif ke Rupiah terdekat lalu ambil selisih antarbatas. Saat menyalin periode yang memiliki kategori arsip dengan limit positif atau total alokasi nol, tampilkan pembagian untuk ditinjau sebelum menyimpan. Semua limit harus nonnegatif dan jumlahnya sama dengan pemasukan rencana saat dikonfirmasi.

Simpan periode, kategori baru, dan limit dalam satu transaksi SQLite. Jika permintaan lain sudah membuat periode itu, batalkan percobaan kedua dan baca periode yang berhasil tersimpan. Edit limit hanya berlaku pada periode yang dipilih. Pengeluaran, sisa limit, dan pemasukan aktual dihitung ulang dari transaksi bulan terkait. Saldo kantong dan dana tersisih berlanjut lintas bulan.

### Memperbarui pertanyaan kuis

- Satu baris `QUIZ_CONFIG_VERSIONS` menyimpan satu paket pertanyaan. `content_json` berisi daftar pertanyaan terurut, ID pertanyaan dan opsi, teks dan deskripsi dalam bahasa Indonesia dan Inggris, `method_id` tiap opsi, serta `tie_break_order` untuk menentukan hasil seri.
- Pengelola konten menyiapkan versi baru sebagai draf di backend. Sebelum menerbitkannya, validasi ID yang unik, teks dan opsi yang lengkap, serta `method_id` yang terdaftar di `BUDGETING_METHODS`. `published_at` menandai versi yang sudah diterbitkan. Setiap revisi berikutnya memakai baris versi baru.
- Aplikasi mengambil versi terbit terbaru yang `schema_version`-nya didukung, lalu memakai versi tersebut sampai sesi kuis selesai. Jika offline, aplikasi memakai versi kompatibel terakhir yang tersimpan atau kuis bawaan. Sesi tamu dapat membaca konfigurasi terbit.

### Skor dan hasil seri

1. Mulai kelima metode dari nol. Ambil satu jawaban terakhir per pertanyaan. Setiap jawaban memberi satu poin kepada `method_id` opsi tersebut. Hitung ulang dari jawaban akhir setelah semua pertanyaan terisi.
2. Ambil metode dengan skor tertinggi. Jika seri, telusuri pertanyaan menurut `tie_break_order` dan pilih metode pertama yang termasuk dalam kelompok skor tertinggi. Urutan bawaan adalah `["q3", "q4", "q5", "q1", "q2"]`, dengan prioritas pada tujuan finansial dan kenyamanan budgeting. Validasi bahwa daftar ini memuat semua ID pertanyaan tepat sekali sebelum menerbitkan paket atau mengganti salinan lokal.
3. Tampilkan rekomendasi dan izinkan pengguna memilih metode lain. Simpan pilihan akhir di `USERS.active_method_id`. Jawaban dan skor hanya digunakan selama sesi kuis.

Misalnya, Kakeibo dan Sinking Fund masing-masing mendapat dua poin, sedangkan FIRE satu poin. Jika jawaban `q3` mengarah ke FIRE dan `q4` ke Kakeibo, aplikasi merekomendasikan Kakeibo.

## Budget, kantong, dan transaksi

```mermaid
erDiagram
    direction TB

    USERS ||..o{ BUDGET_PERIODS : merencanakan
    USERS ||..o{ BUDGET_CATEGORIES : mengelola
    BUDGET_TEMPLATE_ITEMS |o..o{ BUDGET_CATEGORIES : menjadi_asal
    USERS ||..o{ POCKETS : memiliki
    USERS ||..o{ TRANSACTIONS : mencatat
    BUDGET_PERIODS ||--o{ BUDGET_LIMITS : menetapkan
    BUDGET_CATEGORIES ||--o{ BUDGET_LIMITS : mendapat_limit
    BUDGET_CATEGORIES ||..o{ EXPENSE_SUBCATEGORIES : mencakup
    BUDGET_CATEGORIES ||--o{ POCKET_CATEGORIES : terhubung_ke
    POCKETS ||--o{ POCKET_CATEGORIES : terhubung_ke
    BUDGET_CATEGORIES |o..o{ TRANSACTIONS : mengelompokkan
    EXPENSE_SUBCATEGORIES |o..o{ TRANSACTIONS : merinci
    POCKETS |o..o{ TRANSACTIONS : menjadi_sumber
    POCKETS |o..o{ TRANSACTIONS : menjadi_tujuan

    BUDGET_CATEGORIES {
        text id PK
        text user_id FK
        text template_item_id FK "NULL untuk kategori pribadi"
        text name
        text kind "spending, saving, investing"
        text icon_name
        integer sort_order
        datetime created_at
        datetime updated_at
        datetime archived_at
    }

    BUDGET_LIMITS {
        text user_id FK
        text budget_period_id PK, FK
        text category_id PK, FK
        integer limit_rp
        datetime created_at
        datetime updated_at
    }

    EXPENSE_SUBCATEGORIES {
        text id PK
        text user_id FK
        text category_id FK
        text name
        text name_key
        text icon_name
        datetime created_at
        datetime updated_at
        datetime archived_at
    }

    POCKETS {
        text id PK
        text user_id FK
        text name
        text kind "cash, bank, ewallet, other"
        text funding_source
        text icon_name
        text icon_color "Preset atau warna heksadesimal"
        integer opening_balance_rp "Opsional jika saldo awal belum diketahui"
        datetime created_at
        datetime updated_at
        datetime archived_at
    }

    POCKET_CATEGORIES {
        text user_id FK
        text pocket_id PK, FK
        text category_id PK, FK
        datetime created_at
        datetime updated_at
    }

    TRANSACTIONS {
        text id PK
        text user_id FK
        text kind
        text source_pocket_id FK
        text destination_pocket_id FK
        text category_id FK
        text expense_subcategory_id FK
        integer amount_rp
        boolean is_impulsive
        text title
        text note
        date occurred_on
        datetime created_at
        datetime updated_at
    }
```

`POCKET_CATEGORIES` mencatat hubungan banyak-ke-banyak untuk konfigurasi kantong. Kategori budget menunjukkan peruntukan uang, kantong menunjukkan tempat uang tersimpan, dan subkategori merinci pengeluaran. Satu transaksi menyimpan pilihan kategorinya sendiri sehingga perubahan konfigurasi kantong tetap mempertahankan pengelompokan transaksi yang sudah tercatat.

Simpan `POCKETS.icon_color` sebagai salah satu preset `default`, `orange`, `blue`, `green`, `purple`, `red` atau warna kustom dalam format `#RRGGBB`. Gunakan `default` untuk kantong lama yang belum memiliki warna.

| `TRANSACTIONS.kind`      | Kantong sumber          | Kantong tujuan             | Kategori budget | Efek pada saldo kantong                                    |
| ------------------------ | ----------------------- | -------------------------- | --------------- | ---------------------------------------------------------- |
| `income`                 | —                       | Wajib                      | —               | Saldo tujuan naik                                          |
| `expense`                | Wajib                   | —                          | Wajib           | Saldo sumber turun                                         |
| `transfer`               | Wajib                   | Wajib, berbeda dari sumber | —               | Saldo sumber turun dan saldo tujuan naik                   |
| `balance_adjustment`     | Wajib untuk pengurangan | Wajib untuk penambahan     | —               | Saldo kantong dikoreksi lewat salah satu sisi              |
| `goal_contribution`      | Wajib                   | —                          | —               | Dana di kantong sumber disisihkan untuk target             |
| `reservation_adjustment` | —                       | —                          | —               | Dana tersisih berubah melalui `FUND_RESERVATION_MOVEMENTS` |

- Terapkan `CHECK` sesuai tabel di atas. Nominal selalu positif dan tanda pisah berarti kolom harus `NULL`. Hanya `expense` yang dapat memiliki subkategori atau `is_impulsive` aktif. Simpan hasil akhir setelah pengguna dapat mengubah saran otomatis.
- Saldo kantong dihitung dari saldo awal dan transaksi yang mengubah saldo. Sisa limit kategori dihitung dari limit bulanan dikurangi pengeluaran kategori di bulan `occurred_on`. Limit aman harian dan mingguan memakai sisa kategori `spending`. Dashboard, laporan, dan Arthana Pulse menggunakan transaksi yang sama.
- Arsipkan kantong dan kategori yang masih dirujuk agar riwayat tetap bisa ditampilkan.

## Goals dan dana tersisih

```mermaid
erDiagram
    direction TB

    USERS ||..o{ GOALS : membuat
    GOALS |o..o{ FUND_RESERVATION_MOVEMENTS : menerima_alokasi
    POCKETS ||..o{ FUND_RESERVATION_MOVEMENTS : menyimpan_dana
    TRANSACTIONS ||..o{ FUND_RESERVATION_MOVEMENTS : menyebabkan_perubahan

    GOALS {
        text id PK
        text user_id FK
        text name
        text icon_name
        text target_unit "idr atau mg"
        integer target_value
        date deadline
        datetime created_at
        datetime updated_at
        datetime archived_at
    }

    FUND_RESERVATION_MOVEMENTS {
        text id PK
        text user_id FK
        text transaction_id FK
        text pocket_id FK
        text goal_id FK "Opsional untuk tabungan umum"
        integer delta_rp "Positif untuk menyisihkan, negatif untuk melepas"
        datetime created_at
        datetime updated_at
    }
```

- Setoran target uang membuat satu `goal_contribution` dan satu perubahan dana tersisih positif sebesar nominal setoran di kantong yang sama. Contoh, setoran Rp200.000 dari BRI menaikkan dana tersisih dan progres target Rp200.000. Saldo total BRI tetap sama dan dana yang tersedia turun Rp200.000.
- Bila pengeluaran memakai dana tersisih, catat perubahan negatif sebesar dana yang terpakai. Transfer yang ikut membawa dana tersisih mencatat perubahan negatif di kantong asal dan positif di kantong tujuan untuk target yang sama. Beberapa target bisa terdampak oleh satu transaksi.
- Jumlahkan `delta_rp` per kantong untuk mengetahui dana tersisih, atau per target `idr` untuk menghitung progres. Dana tersedia adalah saldo kantong dikurangi dana tersisih, dengan minimum nol. Untuk penyesuaian manual, gunakan satu `reservation_adjustment` per kantong dan alokasi dengan `amount_rp` sebesar nilai absolut perubahan. Estimasi setoran rutin dihitung dari sisa target dan tenggat.
- Simpan, edit, dan hapus transaksi beserta perubahan dana tersisihnya dalam satu transaksi SQLite. Validasi ulang bahwa hasilnya menjaga dana tersisih per alokasi tetap nonnegatif dan sesuai dengan saldo kantong. Saat target aktif diarsipkan, lepaskan dana yang masih tersisih dengan `reservation_adjustment` agar riwayat tetap tercatat.

## Integritas kepemilikan data Fase 1

Implementasi autentikasi menggunakan `users`, `account_links` (pemetaan lokal UID Firebase), `local_session` (penunjuk sesi aktif) dan `pending_account_links` (jurnal penautan). SQLite mempertahankan ID numerik lama pada `pockets` serta `expense_subcategories` dan menegakkan FK gabungan. `budget_categories.id` unik untuk setiap profil, sedangkan `category_key` menghubungkan kategori dengan katalog UI saat ini. Migrasi 002 menambahkan `budget_periods`, `budget_limits`, dan `profile_finance`. Snapshot JSON `profile_finance.payload` menyimpan transaksi, Goals, kontribusi, perubahan saldo dan urutan ID, dengan validasi penunjuk sesi sebelum menulis. Ini penyimpanan transisional; tabel transaksi dan Goals ternormalisasi, FK per referensi transaksi/Goal, serta migrasi referensi metode/template sesuai diagram ERD masih perlu diimplementasikan. Diagram ERD menggambarkan target skema logis Fase 1 produk. Lihat [verifikasi manual autentikasi](arthana-auth-verification.md).

Ambil `user_id` dari profil aktif. Batasi pembacaan, perubahan, dan penghapusan data pribadi dengan `WHERE user_id = ?`, termasuk pencarian berdasarkan ID. Untuk tabel `USERS`, gunakan `WHERE id = ?`. Pisahkan data di memori per profil saat berganti akun. Untuk profil Google, pastikan UID sesi native sesuai dengan tautan SQLite sebelum memberi akses.

Saat migrasi, tempatkan data lokal lama yang belum memiliki pemilik pada satu profil tamu lokal. Pertahankan relasi `pocket_categories` yang sudah ada dan gunakan `category_pockets.category_id` hanya untuk kantong lama yang belum memiliki relasi. Simpan pemetaan ID, relasi, dan versi migrasi dalam satu transaksi. Pembukaan berikutnya membaca keanggotaan dari `POCKET_CATEGORIES`.

Aktifkan `PRAGMA foreign_keys = ON` pada setiap koneksi SQLite. Tetapkan `NOT NULL` pada semua PK dan `user_id`. Pada `BUDGET_PERIODS`, `BUDGET_CATEGORIES`, `POCKETS`, `TRANSACTIONS`, dan `GOALS`, gunakan `user_id REFERENCES USERS(id)` dan `UNIQUE(user_id, id)`. Tabel anak memakai `user_id` yang sama di setiap FK gabungan berikut.

| Tabel anak                   | Kolom FK gabungan                                | Kunci induk                                       |
| ---------------------------- | ------------------------------------------------ | ------------------------------------------------- |
| `BUDGET_LIMITS`              | `(user_id, budget_period_id)`                    | `BUDGET_PERIODS(user_id, id)`                     |
| `BUDGET_LIMITS`              | `(user_id, category_id)`                         | `BUDGET_CATEGORIES(user_id, id)`                  |
| `EXPENSE_SUBCATEGORIES`      | `(user_id, category_id)`                         | `BUDGET_CATEGORIES(user_id, id)`                  |
| `POCKET_CATEGORIES`          | `(user_id, pocket_id)`                           | `POCKETS(user_id, id)`                            |
| `POCKET_CATEGORIES`          | `(user_id, category_id)`                         | `BUDGET_CATEGORIES(user_id, id)`                  |
| `TRANSACTIONS`               | `(user_id, source_pocket_id)`                    | `POCKETS(user_id, id)`                            |
| `TRANSACTIONS`               | `(user_id, destination_pocket_id)`               | `POCKETS(user_id, id)`                            |
| `TRANSACTIONS`               | `(user_id, category_id)`                         | `BUDGET_CATEGORIES(user_id, id)`                  |
| `TRANSACTIONS`               | `(user_id, category_id, expense_subcategory_id)` | `EXPENSE_SUBCATEGORIES(user_id, category_id, id)` |
| `FUND_RESERVATION_MOVEMENTS` | `(user_id, transaction_id)`                      | `TRANSACTIONS(user_id, id)`                       |
| `FUND_RESERVATION_MOVEMENTS` | `(user_id, pocket_id)`                           | `POCKETS(user_id, id)`                            |
| `FUND_RESERVATION_MOVEMENTS` | `(user_id, goal_id)`                             | `GOALS(user_id, id)`                              |

- Tetapkan `UNIQUE(user_id, category_id, id)` dan `category_id NOT NULL` pada `EXPENSE_SUBCATEGORIES`. Pada `TRANSACTIONS`, terapkan `CHECK (expense_subcategory_id IS NULL OR category_id IS NOT NULL)`. Kombinasi ini mengikat subkategori ke kategori dan pemilik transaksi.
- Gunakan indeks unik parsial pada `BUDGET_CATEGORIES(user_id, template_item_id) WHERE archived_at IS NULL AND template_item_id IS NOT NULL` serta `EXPENSE_SUBCATEGORIES(category_id, name_key) WHERE archived_at IS NULL`. Item bawaan yang sama dapat dipakai oleh banyak pengguna.
- Tetapkan `month_start NOT NULL` dan keunikan periode per pengguna seperti pada aturan budget bulanan. Setiap kategori pengeluaran harus memiliki limit untuk periode transaksi. Validasi periode dari `occurred_on` saat menyimpan atau mengedit pengeluaran, termasuk saat tanggalnya berpindah bulan.
- Wajibkan `transaction_id` dan `pocket_id` pada setiap perubahan dana tersisih. Dalam transaksi SQLite yang sama, periksa kecocokan kantong dengan arah transaksi dan batasi setoran target uang ke `goal_id` dengan satuan `idr`. Untuk transfer, perubahan bersih dana tersisih tiap target harus nol.

Rujukan implementasi SQLite untuk [FK gabungan](https://www.sqlite.org/foreignkeys.html#fk_composite) dan [indeks unik parsial](https://www.sqlite.org/partialindex.html#unique_partial_indexes).

## Gold Vault dan target emas

```mermaid
erDiagram
    direction TB

    USERS ||..o{ GOLD_HOLDINGS : memiliki
    GOLD_PRODUCTS ||..o{ GOLD_HOLDINGS : menentukan_jenis
    GOLD_HOLDINGS ||..o{ GOLD_MOVEMENTS : mencatat_beli_jual
    GOALS ||..o{ GOLD_GOAL_MOVEMENTS : menerima_alokasi
    GOLD_HOLDINGS ||..o{ GOLD_GOAL_MOVEMENTS : mengalokasikan_gram
    GOLD_MOVEMENTS |o..o{ GOLD_GOAL_MOVEMENTS : memengaruhi_alokasi
    GOLD_PRODUCTS ||..o{ GOLD_PRICE_SERIES : dipantau_melalui
    GOLD_PRICE_SERIES ||--o{ GOLD_PRICE_QUOTES : memiliki_riwayat
    GOLD_PRICE_SERIES ||..o{ GOLD_PRICE_ALERTS : menjadi_acuan
    USERS ||..o{ GOLD_PRICE_ALERTS : mengatur

    GOLD_PRODUCTS {
        text id PK
        text name
        text kind "batangan, perhiasan, digital"
        text brand
    }

    GOLD_HOLDINGS {
        text id PK
        text user_id FK
        text product_id FK
        text storage_location
    }

    GOLD_MOVEMENTS {
        text id PK
        text holding_id FK
        text kind "buy atau sell"
        integer weight_mg
        integer price_rp_per_gram
        date occurred_on
        datetime created_at
    }

    GOLD_GOAL_MOVEMENTS {
        text id PK
        text goal_id FK
        text holding_id FK
        text gold_movement_id FK "Opsional jika terkait beli atau jual"
        integer delta_mg
        date occurred_on
    }

    GOLD_PRICE_SERIES {
        text id PK
        text product_id FK
        text source
        text price_kind "retail atau buyback"
    }

    GOLD_PRICE_QUOTES {
        text series_id PK, FK
        date quote_on PK
        integer price_rp_per_gram
    }

    GOLD_PRICE_ALERTS {
        text id PK
        text user_id FK
        text series_id FK
        text direction "above atau below"
        integer threshold_rp_per_gram
        boolean is_active
    }
```

- Simpan berat sebagai bilangan bulat dalam miligram. Contoh, 0,5 gram tersimpan sebagai `500`. Berat kepemilikan berasal dari total beli dikurangi total jual. Gunakan rata-rata tertimbang bergerak untuk estimasi biaya per gram dari stok yang masih dimiliki.
- `GOLD_GOAL_MOVEMENTS` mencatat alokasi ke target `mg`. Jumlah alokasi aktif seluruh target pada satu kepemilikan harus berada di antara nol dan berat yang masih dimiliki. Bila penjualan mengurangi emas yang sudah dialokasikan, simpan penjualan dan pelepasan alokasi secara atomik. Saat target emas diarsipkan, lepaskan sisa alokasinya melalui perubahan negatif.
- Pantau harga harian per seri `(product_id, source, price_kind)`. Estimasi nilai jual memakai entri `buyback` terakhir untuk produk terkait jika tersedia. Grafik dan alert memakai riwayat seri tersebut.
