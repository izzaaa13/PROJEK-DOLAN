# DOLAN — Event realtime

API menggunakan Socket.IO untuk menghubungkan web siswa dengan dashboard dosen dan Smartboard.
Siswa masuk dan bergabung ke sesi melalui REST API sebelum membuka koneksi realtime.

## Koneksi dan keamanan

- URL Socket.IO: sama dengan API, default `http://localhost:3000`.
- Kirim JWT melalui `auth.token`: token guru untuk dashboard/Smartboard, token siswa untuk web siswa.
- Siswa hanya dapat bergabung ke sesi kelasnya setelah mencatat keikutsertaan melalui
  `POST /api/mobile/sesi/gabung`.
- Hasil peserta dan peringkat tersedia melalui `GET /api/mobile/sesi/:id/hasil` setelah hasil akhir
  siap; akses dibatasi untuk siswa kelas yang terdaftar pada sesi.
- Room internal per sesi menggunakan `sesi:<id>`; klien hanya mengirim `{ kodeRoom }`.
- Event perintah dari klien memakai acknowledgement `{ ok, data?, pesan? }`.

## Event

| Event | Arah | Payload / hasil | Keterangan |
|---|---|---|---|
| `sesi:gabung` | klien → server | `{ kodeRoom }` | Memvalidasi peran, pemilik/kelas, status, dan keikutsertaan. |
| `sesi:peserta` | server → room | `{ peserta: [{ siswaId, nama, tim, poin }] }` | Daftar peserta dan poin terbaru. |
| `sesi:status` | server → room | `{ sesiId, status }` | Dikirim saat dosen mengubah status sesi. |
| `soal:tampil` | Smartboard → server → room | `{ soalId }` → `{ nomor, total, soal, endsAt, waktuTersisaMs }` | Server mengirim soal tanpa kunci jawaban dan waktu sisa. |
| `soal:jawab` | siswa → server | `{ soalId, opsiId }` atau `{ soalId, isian }` | Server memeriksa batas waktu dan menyimpan jawaban serta poin. |
| `soal:diterima` | server → siswa | `{ soalId }` | Konfirmasi saat jawaban tersimpan, termasuk saat siswa menyambung ulang. |
| `jawaban:masuk` | server → dashboard guru/Smartboard | `{ soalId, siswaId, nama, tim, teksJawaban, benar, poin }` | Jawaban dan hasilnya disiarkan realtime hanya kepada dosen. |
| `sesi:hasil-siap` | server → room | tanpa payload | Memberi tahu siswa bahwa rekap dan peringkat akhir dapat dimuat. |
| `petak:aksi` | Smartboard → server | `{ petakId, tim }` | Guru memberi petak kosong ke tim yang menjawab benar atau mengambil petak milik tim yang menjawab salah. Maksimal satu perubahan per tim per soal. |
| `petak:ubah` | server → room | `{ soalId, tim, petak, timDiproses }` | Menyinkronkan perubahan kepemilikan petak dan jatah tim pada soal aktif. |
| `petak:tim-diproses` | server → guru | `{ soalId, timDiproses }` | Memulihkan status jatah tim saat guru tersambung kembali. |
| `soal:buka` | Smartboard/server → room | tanpa payload → `{ soalId, kunciHuruf, kunciTeks, pembahasan }` | Server otomatis membuka kunci saat durasi soal habis; dosen juga dapat membukanya lebih awal. |
| `sesi:selesai` | server → room | `{ sesiId, status }` | Dikirim saat dosen menyelesaikan sesi. |

Timer jawaban dan skor kuis dihitung oleh server. Setelah jawaban soal terakhir dibuka,
aplikasi siswa berpindah otomatis ke hasil sesi; rekap jawaban kosong dihitung sebagai tidak
terjawab. Khusus Rebut Sawah, hasil pertama tiap tim pada satu soal menjadi hasil tim: guru
memilih satu petak kosong untuk memberi sawah setelah jawaban benar, atau satu petak milik tim
untuk mengambil sawah setelah jawaban salah. Hasil sesi baru dibuka setelah perubahan sawah
yang masih memungkinkan diproses, atau guru menyelesaikan sesi. Setiap tim hanya mendapat satu
perubahan petak per soal; papan tidak menampilkan angka nilai. Smartboard tetap menampilkan
jumlah siswa yang menjawab pada ronde aktif. Kunci dan pembahasan tidak dikirim kepada siswa
sebelum event `soal:buka`.
