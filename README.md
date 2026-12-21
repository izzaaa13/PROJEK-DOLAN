# DOLAN — Web & API

DOLAN (Digital Olah Logika Ajar Nusantara): platform game edukasi berbasis kuis untuk kelas SMA/SMK.
Repositori ini berisi aplikasi siswa, API bersama (`api/`), dan web dashboard guru serta Smartboard (`web/`).

- Dokumentasi API: [docs/API.md](docs/API.md)
- Koleksi Postman: [docs/dolan.postman_collection.json](docs/dolan.postman_collection.json)

## Menjalankan lokal

Butuh Node.js 20+ dan MySQL 8 / MariaDB.

```bash
cd api
cp .env.example .env
npm install
mysql -u root -p < database/schema.sql
npm run seed
npm run dev
```

API tersedia di `http://localhost:3000/api/health`.

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

Dashboard dosen dan Smartboard tersedia di `http://localhost:5174`.

Di terminal lain, jalankan web siswa dari root repositori:

```bash
cp .env.example .env
npm install
npm run dev
```

Web siswa tersedia di `http://localhost:5173`. Kedua web tersambung ke API yang sama pada port 3000;
ketika dosen membuka sesi, siswa dapat bergabung memakai kode kelas, NIS, dan kode room. Soal,
jawaban, pembahasan, dan poin sesi disinkronkan melalui Socket.IO.

Akun contoh: `guru@dolan.test` / `password123`.
Siswa contoh: kode kelas `KLS-7Q2`, NIS `20261040`.

## Struktur

```text
api/   Express + Socket.IO + mysql2 + JWT
web/   Dashboard dosen dan Smartboard (React + Vite + React Router)
src/   Web siswa (React + Vite)
docs/  Dokumentasi API dan event realtime
```
