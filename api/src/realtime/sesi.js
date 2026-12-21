import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import * as Mobile from '../models/mobile.model.js';
import * as Sesi from '../models/sesi.model.js';
import * as Soal from '../models/soal.model.js';
import { hitungPoin } from '../utils/poin.js';

const TINGKAT_YAKIN = ['ragu', 'cukup', 'yakin'];
const rondeAktif = new Map();
const kunciJawaban = new Set();
const hasilSiapSesi = new Set();
const hasilTertundaSesi = new Set();
let ioAktif;

class GalatRealtime extends Error {}

function ruangSesi(id) {
  return `sesi:${id}`;
}

function ruangGuru(id) {
  return `sesi:${id}:guru`;
}

function tolak(pesan) {
  throw new GalatRealtime(pesan);
}

function siarkanHasilSesi(sesiId) {
  if (hasilSiapSesi.has(sesiId)) return;
  hasilSiapSesi.add(sesiId);
  ioAktif.to(ruangSesi(sesiId)).emit('sesi:hasil-siap');
}

function tanganiEvent(handler) {
  return (payload, callback) => {
    const ack = typeof callback === 'function' ? callback : () => {};
    Promise.resolve()
      .then(() => handler(payload))
      .then((data) => ack({ ok: true, data }))
      .catch((error) => {
        if (!(error instanceof GalatRealtime)) console.error('Kesalahan event realtime DOLAN:', error);
        ack({
          ok: false,
          pesan: error instanceof GalatRealtime ? error.message : 'Terjadi kesalahan saat memproses sesi.',
        });
      });
  };
}

function soalUntukSiswa(soal) {
  return {
    id: soal.id,
    tipe: soal.tipe,
    teks: soal.teks,
    bloom: soal.bloom,
    durasiDetik: soal.durasiDetik,
    opsi: soal.tipe === 'isian'
      ? []
      : soal.opsi.map(({ id, huruf, teks }) => ({ id, huruf, teks })),
  };
}

function bukaRonde(sesiId) {
  const ronde = rondeAktif.get(sesiId);
  if (!ronde) return null;

  if (!ronde.dibuka) {
    const benar = ronde.soal.opsi.filter((opsi) => opsi.kunci);
    ronde.kunci = {
      soalId: ronde.soal.id,
      kunciHuruf: benar[0]?.huruf ?? null,
      kunciTeks: benar.map((opsi) => opsi.teks).join(' / '),
      pembahasan: ronde.soal.pembahasan,
    };
    ronde.dibuka = true;
    clearTimeout(ronde.timerJawaban);
    ioAktif.to(ruangSesi(sesiId)).emit('soal:buka', ronde.kunci);
    if (ronde.nomor === ronde.total) {
      if (ronde.template === 'rebut_sawah') {
        tandaiHasilSesiJikaSiap(sesiId, ronde).catch((error) => {
          console.error('Gagal memeriksa kesiapan hasil Rebut Sawah:', error);
        });
      } else {
        siarkanHasilSesi(sesiId);
      }
    }
  }

  return ronde.kunci;
}

async function tandaiHasilSesiJikaSiap(sesiId, ronde) {
  if (
    rondeAktif.get(sesiId) !== ronde
    || ronde.nomor !== ronde.total
    || !ronde.dibuka
    || ronde.jawabanMemproses.size > 0
  ) return;
  if (ronde.template === 'rebut_sawah') {
    const petak = await Sesi.ambilPetak(sesiId);
    for (const [tim, benar] of ronde.hasilSawahTim) {
      if (ronde.sawahDiprosesTim.has(tim)) continue;
      const adaPetakTersedia = petak.some((item) => (
        benar ? !item.timPemilik : item.timPemilik === tim
      ));
      if (adaPetakTersedia) return;
    }
  }
  if (!hasilSiapSesi.has(sesiId)) {
    siarkanHasilSesi(sesiId);
  }
}

async function kirimPeserta(sesiId) {
  const peserta = await Sesi.ambilPeserta(sesiId);
  ioAktif.to(ruangSesi(sesiId)).emit('sesi:peserta', { peserta });
  return peserta;
}

async function validasiGuruDiSesi(socket) {
  if (socket.data.peran !== 'guru' || !socket.data.sesiId) {
    tolak('Aksi ini hanya bisa dilakukan guru yang bergabung ke sesi.');
  }
  const sesi = await Sesi.cariById(socket.data.sesiId);
  if (!sesi || sesi.guruId !== socket.data.penggunaId) {
    tolak('Sesi tidak ditemukan atau bukan milik guru ini.');
  }
  return sesi;
}

async function gabung(socket, payload) {
  const kodeRoom = String(payload?.kodeRoom ?? '').replace(/\D/g, '');
  if (!/^\d{6}$/.test(kodeRoom)) tolak('Kode room harus 6 digit angka.');

  let sesi;
  if (socket.data.peran === 'guru') {
    const daftar = await Sesi.daftar(socket.data.penggunaId, { kodeRoom });
    if (daftar.length === 0) tolak('Sesi tidak ditemukan atau bukan milik guru ini.');
    sesi = await Sesi.cariById(daftar[0].id);
  } else {
    const siswa = await Mobile.cariSiswa(socket.data.penggunaId);
    if (!siswa) tolak('Akun siswa tidak ditemukan, silakan masuk ulang.');
    sesi = await Mobile.cariSesiByKode(kodeRoom);
    if (!sesi) tolak('Sesi dengan kode room ini tidak ditemukan.');
    if (sesi.kelasId !== siswa.kelasId) tolak('Sesi ini bukan untuk kelas Anda.');
    if (sesi.status === 'draf') tolak('Sesi belum dibuka.');
    const sudahTerdaftar = await Mobile.siswaPesertaSesi(sesi.id, siswa.id);
    if (sesi.status === 'selesai' && !sudahTerdaftar) {
      tolak('Sesi sudah selesai dan akun ini tidak terdaftar sebagai peserta.');
    }
    if (!sudahTerdaftar) {
      tolak('Gabung ke sesi melalui aplikasi siswa terlebih dahulu.');
    }
    socket.data.siswa = siswa;
  }

  socket.data.sesiId = sesi.id;
  socket.join(ruangSesi(sesi.id));
  if (socket.data.peran === 'guru') {
    socket.join(ruangGuru(sesi.id));
  }

  const peserta = await kirimPeserta(sesi.id);
  const ronde = rondeAktif.get(sesi.id);
  if (ronde) {
    socket.emit('soal:tampil', {
      ...ronde.payload,
      waktuTersisaMs: Math.max(0, ronde.endsAt - Date.now()),
    });
    if (ronde.dibuka) {
      socket.emit('soal:buka', ronde.kunci);
    }
    if (socket.data.peran === 'guru' && ronde.template === 'rebut_sawah') {
      socket.emit('petak:tim-diproses', {
        soalId: ronde.soal.id,
        timDiproses: [...ronde.sawahDiprosesTim],
      });
    }
    if (socket.data.peran === 'guru') {
      ronde.jawaban.forEach((jawaban) => socket.emit('jawaban:masuk', jawaban));
    } else if (await Mobile.sudahMenjawabSesi(sesi.id, socket.data.penggunaId, ronde.soal.id)) {
      socket.emit('soal:diterima', { soalId: ronde.soal.id });
    }
  }

  if (
    socket.data.peran === 'siswa'
    && hasilSesiTersedia(sesi.id, sesi.status)
  ) {
    socket.emit('sesi:hasil-siap');
  }

  return { sesi, peserta };
}

async function tampilkanSoal(socket, payload) {
  const sesi = await validasiGuruDiSesi(socket);
  if (sesi.status !== 'berlangsung') tolak('Mulai sesi terlebih dahulu sebelum menampilkan soal.');
  if (hasilSiapSesi.has(sesi.id)) tolak('Sesi sudah mencapai layar hasil.');

  const soalId = Number(payload?.soalId);
  if (!Number.isInteger(soalId) || soalId < 1) tolak('ID soal tidak valid.');
  const daftarSoal = await Soal.daftarByKuis(sesi.kuisId, sesi.jumlahSoal);
  const indeks = daftarSoal.findIndex((soal) => soal.id === soalId);
  if (indeks < 0) tolak('Soal tidak termasuk dalam sesi ini.');
  const rondeSebelumnya = rondeAktif.get(sesi.id);
  if (
    rondeSebelumnya
    && rondeSebelumnya.soal.id !== soalId
    && await adaTindakanSawahMenunggu(sesi.id, rondeSebelumnya)
  ) {
    tolak('Selesaikan perubahan sawah untuk tim yang sudah menjawab sebelum pindah soal.');
  }

  const soal = daftarSoal[indeks];
  if (rondeSebelumnya) clearTimeout(rondeSebelumnya.timerJawaban);
  const endsAt = Date.now() + soal.durasiDetik * 1000;
  const payloadSoal = {
    sesiId: sesi.id,
    nomor: indeks + 1,
    total: daftarSoal.length,
    soal: soalUntukSiswa(soal),
    endsAt,
    waktuTersisaMs: soal.durasiDetik * 1000,
  };
  const ronde = {
    nomor: indeks + 1,
    total: daftarSoal.length,
    template: sesi.template,
    soal,
    payload: payloadSoal,
    endsAt,
    dibuka: false,
    kunci: null,
    terjawab: new Set(),
    jawabanMemproses: new Set(),
    jawaban: [],
    hasilSawahTim: new Map(),
    sawahDiprosesTim: new Set(),
    timSawahMemproses: new Set(),
    timerJawaban: null,
  };
  rondeAktif.set(sesi.id, ronde);
  ronde.timerJawaban = setTimeout(() => {
    if (rondeAktif.get(sesi.id) === ronde) bukaRonde(sesi.id);
  }, soal.durasiDetik * 1000);
  ioAktif.to(ruangSesi(sesi.id)).emit('soal:tampil', payloadSoal);
  return payloadSoal;
}

async function adaTindakanSawahMenunggu(sesiId, ronde) {
  if (ronde.template !== 'rebut_sawah') return false;
  const petak = await Sesi.ambilPetak(sesiId);
  for (const [tim, benar] of ronde.hasilSawahTim) {
    if (ronde.sawahDiprosesTim.has(tim)) continue;
    if (petak.some((item) => (benar ? !item.timPemilik : item.timPemilik === tim))) return true;
  }
  return false;
}

async function ubahPetak(socket, payload) {
  const sesi = await validasiGuruDiSesi(socket);
  if (sesi.template !== 'rebut_sawah') tolak('Petak hanya tersedia untuk sesi Rebut Sawah.');
  if (sesi.status !== 'berlangsung') tolak('Sesi harus berlangsung untuk memilih petak.');

  const ronde = rondeAktif.get(sesi.id);
  if (!ronde || ronde.template !== 'rebut_sawah') tolak('Tampilkan soal Rebut Sawah terlebih dahulu.');

  const petakId = Number(payload?.petakId);
  if (!Number.isInteger(petakId) || petakId < 1) tolak('Petak tidak valid.');
  const tim = String(payload?.tim ?? '');
  if (!['A', 'B', 'C', 'D'].includes(tim)) tolak('Tim tidak valid.');
  if (!ronde.hasilSawahTim.has(tim)) tolak(`Tim ${tim} belum menjawab soal ini.`);
  if (ronde.sawahDiprosesTim.has(tim) || ronde.timSawahMemproses.has(tim)) {
    tolak(`Jatah sawah Tim ${tim} untuk soal ini sudah digunakan.`);
  }

  const benar = ronde.hasilSawahTim.get(tim);
  const pemilikLama = benar ? null : tim;
  const pemilikBaru = benar ? tim : null;
  ronde.timSawahMemproses.add(tim);
  try {
    const petak = await Sesi.ubahPemilikPetak(sesi.id, petakId, pemilikLama, pemilikBaru);
    if (!petak) {
      tolak(benar
        ? 'Pilih petak kosong untuk memberikan sawah.'
        : `Pilih petak milik Tim ${tim} untuk mengambil sawah.`);
    }

    ronde.sawahDiprosesTim.add(tim);
    const perubahan = {
      soalId: ronde.soal.id,
      tim,
      petak,
      timDiproses: [...ronde.sawahDiprosesTim],
    };
    ioAktif.to(ruangSesi(sesi.id)).emit('petak:ubah', perubahan);
    await tandaiHasilSesiJikaSiap(sesi.id, ronde).catch((error) => {
      console.error('Gagal memeriksa kesiapan hasil Rebut Sawah:', error);
    });
    return perubahan;
  } finally {
    ronde.timSawahMemproses.delete(tim);
  }
}

async function terimaJawaban(socket, payload) {
  const sesiId = socket.data.sesiId;
  if (socket.data.peran !== 'siswa' || !sesiId || !socket.data.siswa) {
    tolak('Masuk ke sesi sebagai siswa terlebih dahulu.');
  }
  const ronde = rondeAktif.get(sesiId);
  const soalId = Number(payload?.soalId);
  if (!ronde || ronde.soal.id !== soalId) tolak('Tidak ada soal aktif yang sesuai.');
  if (ronde.sesiSelesai) tolak('Sesi sudah selesai.');
  if (ronde.dibuka || Date.now() > ronde.endsAt) tolak('Waktu menjawab soal ini sudah habis.');

  const siswa = socket.data.siswa;
  const kunci = `${sesiId}:${siswa.id}:${soalId}`;
  if (kunciJawaban.has(kunci) || ronde.terjawab.has(siswa.id)) {
    tolak('Jawaban untuk soal ini sudah dikirim.');
  }
  kunciJawaban.add(kunci);
  ronde.jawabanMemproses.add(siswa.id);
  try {
    if (await Mobile.sudahMenjawabSesi(sesiId, siswa.id, soalId)) {
      tolak('Jawaban untuk soal ini sudah dikirim.');
    }

    let opsiId = null;
    let isian = null;
    let teksJawaban;
    let benar;
    if (ronde.soal.tipe === 'isian') {
      isian = String(payload?.isian ?? '').trim().slice(0, 255);
      if (!isian) tolak('Jawaban isian wajib diisi.');
      teksJawaban = isian;
      const normalkan = (teks) => String(teks).trim().toLowerCase().replace(/\s+/g, ' ');
      benar = ronde.soal.opsi.some((opsi) => normalkan(opsi.teks) === normalkan(isian));
    } else {
      opsiId = Number(payload?.opsiId);
      const opsi = ronde.soal.opsi.find((pilihan) => pilihan.id === opsiId);
      if (!opsi) tolak('Pilihan jawaban tidak valid.');
      teksJawaban = `${opsi.huruf}. ${opsi.teks}`;
      benar = opsi.kunci;
    }

    const yakinMentah = payload?.yakin ?? null;
    if (yakinMentah !== null && yakinMentah !== '' && !TINGKAT_YAKIN.includes(yakinMentah)) {
      tolak('Tingkat keyakinan harus ragu, cukup, atau yakin.');
    }
    const yakin = yakinMentah && TINGKAT_YAKIN.includes(yakinMentah) ? yakinMentah : null;

    const waktuMs = Math.max(0, Math.min(ronde.soal.durasiDetik * 1000, Date.now() - (ronde.endsAt - ronde.soal.durasiDetik * 1000)));
    const poin = hitungPoin(benar, waktuMs, ronde.soal.durasiDetik);
    const hasilSimpan = await Mobile.simpanJawabanSesi({
      sesiId,
      siswaId: siswa.id,
      soalId,
      opsiId,
      isian,
      benar,
      waktuMs,
      yakin,
      poin,
      rebutSawah: ronde.template === 'rebut_sawah',
    });

    const jawaban = {
      soalId,
      siswaId: siswa.id,
      nama: siswa.nama,
      tim: hasilSimpan.tim,
      teksJawaban,
      benar,
      poin,
    };
    if (ronde.template === 'rebut_sawah' && !ronde.hasilSawahTim.has(hasilSimpan.tim)) {
      ronde.hasilSawahTim.set(hasilSimpan.tim, benar);
    }
    ronde.terjawab.add(siswa.id);
    ronde.jawaban.push(jawaban);
    ioAktif.to(ruangGuru(sesiId)).emit('jawaban:masuk', jawaban);
    const peserta = await kirimPeserta(sesiId);
    if (ronde.nomor === ronde.total && ronde.terjawab.size >= peserta.length) {
      bukaRonde(sesiId);
    }
    return { diterima: true };
  } finally {
    kunciJawaban.delete(kunci);
    ronde.jawabanMemproses.delete(siswa.id);
    if (hasilTertundaSesi.has(sesiId) && ronde.jawabanMemproses.size === 0) {
      hasilTertundaSesi.delete(sesiId);
      siarkanHasilSesi(sesiId);
      if (rondeAktif.get(sesiId) === ronde) rondeAktif.delete(sesiId);
    }
    if (ronde.nomor === ronde.total && ronde.dibuka) {
      tandaiHasilSesiJikaSiap(sesiId, ronde).catch((error) => {
        console.error('Gagal memeriksa kesiapan hasil sesi:', error);
      });
    }
  }
}

async function bukaJawaban(socket) {
  const sesi = await validasiGuruDiSesi(socket);
  const kunci = bukaRonde(sesi.id);
  if (!kunci) tolak('Belum ada soal yang ditampilkan.');
  return kunci;
}

export function siarkanStatusSesi(sesi) {
  if (!ioAktif || !sesi) return;
  const payload = { sesiId: sesi.id, status: sesi.status };
  if (sesi.status === 'berlangsung') {
    hasilSiapSesi.delete(sesi.id);
    hasilTertundaSesi.delete(sesi.id);
  }
  if (sesi.status === 'selesai') {
    const ronde = rondeAktif.get(sesi.id);
    if (ronde) {
      clearTimeout(ronde.timerJawaban);
      ronde.sesiSelesai = true;
    }
    if (ronde?.jawabanMemproses.size > 0) {
      hasilTertundaSesi.add(sesi.id);
    } else {
      siarkanHasilSesi(sesi.id);
      rondeAktif.delete(sesi.id);
    }
  }
  ioAktif.to(ruangSesi(sesi.id)).emit('sesi:status', payload);
  if (sesi.status === 'selesai') {
    ioAktif.to(ruangSesi(sesi.id)).emit('sesi:selesai', payload);
  }
}

export function hasilSesiTersedia(sesiId, status) {
  const id = Number(sesiId);
  const ronde = rondeAktif.get(id);
  if (ronde?.jawabanMemproses.size > 0) return false;
  return hasilSiapSesi.has(id) || status === 'selesai';
}

export function pasangRealtime(server) {
  const originDiizinkan = process.env.NODE_ENV === 'production'
    ? (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174')
      .split(',').map((origin) => origin.trim())
    : true;
  ioAktif = new Server(server, { cors: { origin: originDiizinkan } });

  ioAktif.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Silakan masuk terlebih dahulu.'));
      const data = jwt.verify(token, process.env.JWT_SECRET);
      if (!['guru', 'siswa'].includes(data.peran)) {
        return next(new Error('Token tidak memiliki peran yang valid.'));
      }
      socket.data = { peran: data.peran, penggunaId: data.id };
      next();
    } catch {
      next(new Error('Sesi login tidak valid atau kedaluwarsa.'));
    }
  });

  ioAktif.on('connection', (socket) => {
    socket.on('sesi:gabung', tanganiEvent((payload) => gabung(socket, payload)));
    socket.on('soal:tampil', tanganiEvent((payload) => tampilkanSoal(socket, payload)));
    socket.on('soal:jawab', tanganiEvent((payload) => terimaJawaban(socket, payload)));
    socket.on('soal:buka', tanganiEvent(() => bukaJawaban(socket)));
    socket.on('petak:aksi', tanganiEvent((payload) => ubahPetak(socket, payload)));
  });

  return ioAktif;
}
