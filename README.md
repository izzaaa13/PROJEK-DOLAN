<<<<<<< HEAD
# DOLAN — Web & API

DOLAN (Digital Olah Logika Ajar Nusantara): platform game edukasi berbasis kuis untuk kelas SMA/SMK.
Repositori ini berisi **API** (`api/`) dan **web** (`web/`: dashboard guru `/guru` + smartboard `/arena`).

- Panduan kode: [docs/CLAUDE.md](docs/CLAUDE.md)
- Dokumentasi API (untuk tim mobile): [docs/API.md](docs/API.md) + [koleksi Postman](docs/dolan.postman_collection.json)

## Menjalankan di laptop

Butuh Node.js 20+ dan MySQL 8 / MariaDB (XAMPP).

```bash
# 1. API dan database (membuat database baru bernama dolan_app)
cd api
cp .env.example .env        # sesuaikan DB_USER, DB_PASS, DB_PORT, JWT_SECRET
npm install
npm run migrate             # tidak mengubah database dolan lama
npm run seed                # isi ulang data contoh
npm run dev                 # http://localhost:3000/api/health → "database": "ok"

# 2. Web (terminal lain)
cd ../web
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm install
npm run dev                 # http://localhost:5173
```

Akun contoh: `guru@dolan.test` / `password123`. Siswa (mobile): kode kelas `KLS-7Q2`, NIS `20261040`.
Smartboard: buka `http://localhost:5173/arena` dan masuk dengan akun guru.

`web/src/services/api.js` punya saklar `PAKAI_DUMMY`. Nilainya `false` (memakai API); ubah ke `true` untuk
mencoba tampilan tanpa API (hanya membaca, data dari `web/src/data/dummy.js`).

## Struktur

```
api/   Express 4 + mysql2 (SQL biasa) + JWT + bcrypt
       src/routes → controllers → models, utils/respon.js untuk format { data, pesan }
web/   React 18 + Vite + React Router 6
       pages/, components/, services/ (satu-satunya tempat fetch), theme/tokens.js
docs/  PRD, API.md, EVENTS.md, koleksi Postman
```
=======
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# PEMBAGIAN TUGAS KELOMPOK

## Pengembangan Aplikasi Pembelajaran

### 1. Afriza – Halaman Latihan
Bertanggung jawab dalam pengembangan halaman latihan, meliputi:
- Membuat tampilan daftar latihan.
- Membuat kategori latihan (Semua, Matematika, Biologi, dan Sejarah).
- Membuat daftar materi latihan.
- Membuat fitur melanjutkan latihan terakhir.
- Menampilkan jumlah soal dan status latihan.
- Membuat navigasi menuju halaman pengerjaan soal.

### 2. Audy – Halaman Hasil Latihan
Bertanggung jawab dalam pengembangan halaman hasil latihan, meliputi:
- Membuat tampilan hasil latihan.
- Menampilkan nilai akhir pengguna.
- Menampilkan jumlah jawaban benar dan salah.
- Membuat indikator atau grafik hasil setiap level.
- Menampilkan nomor soal beserta status jawaban.
- Membuat fitur mengulang soal yang salah.
- Membuat tombol untuk melanjutkan latihan.

### 3. Dea – Halaman Pengerjaan Soal
Bertanggung jawab dalam pengembangan halaman pengerjaan soal, meliputi:
- Membuat tampilan pertanyaan dan pilihan jawaban.
- Membuat pilihan jawaban A, B, C, dan D.
- Membuat indikator progres pengerjaan soal.
- Membuat pilihan tingkat keyakinan (Ragu, Cukup Yakin, dan Yakin).
- Membuat fitur memilih jawaban.
- Membuat tombol petunjuk dan periksa jawaban.

### 4. Kiki – Halaman Peringkat
Bertanggung jawab dalam pengembangan halaman peringkat, meliputi:
- Membuat tampilan halaman peringkat pengguna.
- Menampilkan tiga pengguna dengan peringkat tertinggi.
- Membuat daftar peringkat seluruh siswa.
- Membuat pilihan peringkat siswa dan tim.
- Membuat filter peringkat mingguan dan bulanan.
- Menampilkan nama, inisial, dan jumlah poin pengguna.
- Menampilkan posisi peringkat pengguna saat ini.

---

## TUGAS BERSAMA

Seluruh anggota kelompok memiliki tanggung jawab bersama untuk:
1. Menyesuaikan tampilan aplikasi dengan desain yang telah ditentukan.
2. Mengembangkan aplikasi menggunakan React.
3. Memastikan tampilan responsif pada perangkat mobile dan desktop.
4. Mengintegrasikan setiap halaman agar dapat terhubung dengan baik.
5. Melakukan pengujian terhadap fitur aplikasi.
6. Memperbaiki kesalahan atau bug yang ditemukan.
7. Memastikan aplikasi berjalan dengan baik sebelum dikumpulkan.

---

## KETERANGAN

Setiap anggota bertanggung jawab atas bagian masing-masing sesuai pembagian tugas. Seluruh hasil pekerjaan akan digabungkan menjadi satu aplikasi pembelajaran yang memiliki tampilan dan fungsi yang saling terintegrasi.
>>>>>>> 72846e00c9dd76c750adb395f29f1b721d4d0fa7
