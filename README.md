# DOLAN — Web & API

DOLAN (Digital Olah Logika Ajar Nusantara): platform game edukasi berbasis kuis untuk kelas SMA/SMK.
Repositori ini berisi API (`api/`) dan web dashboard guru serta Smartboard (`web/`).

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

Web tersedia di `http://localhost:5173`.

Akun contoh: `guru@dolan.test` / `password123`.
Siswa contoh: kode kelas `KLS-7Q2`, NIS `20261040`.

## Struktur

```text
api/   Express + mysql2 + JWT
web/   React + Vite + React Router
docs/  Dokumentasi API dan event
```
