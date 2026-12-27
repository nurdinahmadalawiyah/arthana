# Feature-based Clean Architecture

Fitur yang memiliki aturan bisnis dan persistensi mengikuti tiga layer:

```text
src/features/<feature>/
├── data/          # Datasource, DTO/model, dan implementasi repository
├── domain/        # Entity, kontrak repository, dan use case murni
└── presentation/  # Screen, komponen fitur, dan store
```

Folder hanya dibuat untuk layer yang memiliki kode. Fitur UI-only cukup menggunakan presentation; tidak perlu folder kosong.

Fitur utama:

- `welcome`
- `auth`
- `security`
- `quiz` (scoring, rekomendasi dan sesi kuis sementara)
- `onboarding` (gate, lifecycle, layar setup awal dan koordinasi penyimpanan)
- `budget` (aturan alokasi, limit dan persistensi budget)
- `transactions`
- `goals`
- `finance` (ledger, operasi finansial atomik, state bersama)
- `pockets` (kantong dan kategori)
- `dashboard` (ringkasan, bukan pemilik ledger)
- `profile`, `settings`, `achievements`, `notifications`

`app/(onboarding)` adalah route group untuk mengelompokkan navigasi, bukan feature bisnis. Screen di dalamnya mengarah ke feature `welcome`, `auth`, `quiz`, dan `onboarding`. Route setup hanya mengekspor screen onboarding. Module `onboarding` memiliki domain dan presentation; tidak memiliki data layer karena memakai use case Budget serta kontrak sesi Auth dan Quiz. DI hanya merangkai dependency. Auth mempublikasikan status selesai dari data yang telah di-commit oleh Budget; Quiz tetap dimiliki profil yang aktif dan tidak disimpan ke database.

Aturan dependensi:

1. `domain` tidak mengimpor `data`, `presentation`, React Native, atau Expo.
2. `data` boleh mengimpor `domain` untuk mengimplementasikan kontrak repository.
3. `presentation` boleh mengimpor `domain` dan komponen shared, tetapi tidak mengakses datasource secara langsung.
4. `app/` hanya berisi route Expo Router dan adapter menuju screen fitur.
