# Arthana — aturan coding

Sebelum membuat, memperbaiki, atau merefactor kode Arthana, baca dan ikuti [Arthana Coding Rules](docs/arthana-coding-rules.md). Dokumen tersebut adalah acuan utama coding untuk proyek ini.

- Pertahankan Clean Architecture tiga layer: data, domain, presentation. Gunakan modul auth sebagai acuan struktur dan penamaan.
- Pakai foundation `@/core/errors`, composition root `core/di`, infrastruktur storage, shared UI, dan i18n yang sudah tersedia.
- Jaga kepemilikan data per profil dan kompatibilitas data pengguna. Jangan membuat perubahan destruktif atau refactor unrelated.
- Untuk sementara jangan menambahkan tes otomatis tanpa instruksi pengguna. Jalankan quality gate yang relevan dan laporkan hasil serta keterbatasan verifikasi secara jujur.
