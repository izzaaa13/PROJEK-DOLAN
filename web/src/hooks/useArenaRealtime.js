import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { ambilToken } from '../services/auth.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const PETAK_KOSONG = [];

export function useArenaRealtime(kodeRoom, petakAwal = PETAK_KOSONG) {
  const [peserta, setPeserta] = useState([]);
  const [jawaban, setJawaban] = useState([]);
  const [petak, setPetak] = useState(petakAwal);
  const [timTerpilih, setTimTerpilih] = useState(null);
  const [timDiproses, setTimDiproses] = useState(new Set());
  const [soalAktifId, setSoalAktifId] = useState(null);
  const [soalDibukaId, setSoalDibukaId] = useState(null);
  const [terhubung, setTerhubung] = useState(false);
  const [error, setError] = useState('');
  const socketRef = useRef(null);
  const soalAktifIdRef = useRef(null);

  const hasilSawahTim = useMemo(() => {
    const hasil = new Map();
    jawaban.forEach((item) => {
      if (item.tim && !hasil.has(item.tim)) hasil.set(item.tim, item.benar);
    });
    return hasil;
  }, [jawaban]);
  const sawahMenunggu = useMemo(() => {
    for (const [tim, benar] of hasilSawahTim) {
      if (timDiproses.has(tim)) continue;
      if (petak.some((item) => (benar ? !item.timPemilik : item.timPemilik === tim))) return true;
    }
    return false;
  }, [hasilSawahTim, petak, timDiproses]);

  useEffect(() => {
    setPetak(petakAwal);
  }, [petakAwal]);

  useEffect(() => {
    if (!kodeRoom) return undefined;
    const socket = io(API_URL, { auth: { token: ambilToken() } });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('sesi:gabung', { kodeRoom }, (respons) => {
        if (!respons?.ok) {
          setTerhubung(false);
          setError(respons?.pesan || 'Tidak dapat bergabung ke sesi realtime.');
          return;
        }
        setError('');
        setTerhubung(true);
      });
    });
    socket.on('connect_error', (galat) => {
      setTerhubung(false);
      setError(galat.message || 'Koneksi realtime gagal.');
    });
    socket.on('disconnect', () => setTerhubung(false));
    socket.on('sesi:peserta', ({ peserta: daftar = [] }) => setPeserta(daftar));
    socket.on('soal:tampil', ({ soal }) => {
      soalAktifIdRef.current = soal?.id ?? null;
      setSoalAktifId(soalAktifIdRef.current);
      setJawaban([]);
      setTimTerpilih(null);
      setTimDiproses(new Set());
      setSoalDibukaId(null);
    });
    socket.on('jawaban:masuk', (jawabanBaru) => {
      setJawaban((sebelumnya) => [
        ...sebelumnya.filter((item) => item.siswaId !== jawabanBaru.siswaId),
        jawabanBaru,
      ]);
    });
    socket.on('soal:buka', ({ soalId }) => setSoalDibukaId(soalId));
    socket.on('petak:tim-diproses', ({ soalId, timDiproses: daftar = [] }) => {
      if (Number(soalAktifIdRef.current) === Number(soalId)) setTimDiproses(new Set(daftar));
    });
    socket.on('petak:ubah', ({ soalId, tim, petak: petakBaru, timDiproses: daftar = [] }) => {
      setPetak((sebelumnya) => sebelumnya.map((item) => (
        Number(item.id) === Number(petakBaru.id) ? petakBaru : item
      )));
      if (Number(soalAktifIdRef.current) === Number(soalId)) {
        setTimDiproses(new Set(daftar));
        setTimTerpilih((sebelumnya) => sebelumnya === tim ? null : sebelumnya);
      }
    });
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [kodeRoom]);

  const kirimEvent = useCallback((nama, payload) => {
    const socket = socketRef.current;
    if (!socket?.connected) {
      setError('Koneksi realtime terputus. Muat ulang halaman arena untuk menyambung kembali.');
      return;
    }
    socket.emit(nama, payload, (respons) => {
      if (!respons?.ok) {
        setError(respons?.pesan || 'Aksi realtime gagal.');
        return;
      }
      setError('');
    });
  }, []);

  const tampilkanSoal = useCallback((soalId) => {
    kirimEvent('soal:tampil', { soalId });
  }, [kirimEvent]);

  const bukaJawaban = useCallback(() => {
    kirimEvent('soal:buka');
  }, [kirimEvent]);

  const pilihTim = useCallback((tim) => {
    setTimTerpilih(tim);
  }, []);

  const ubahPetak = useCallback((petakId) => {
    if (!timTerpilih) {
      setError('Pilih tim pada ringkasan jawaban terlebih dahulu.');
      return;
    }
    kirimEvent('petak:aksi', { petakId, tim: timTerpilih });
  }, [kirimEvent, timTerpilih]);

  const pilihTimBerdasarkanHasil = useCallback((tim) => {
    if (!hasilSawahTim.has(tim) || timDiproses.has(tim)) return;
    pilihTim(tim);
  }, [hasilSawahTim, pilihTim, timDiproses]);

  return {
    peserta,
    jawaban,
    petak,
    timTerpilih,
    timDiproses,
    soalAktifId,
    soalDibukaId,
    hasilSawahTim,
    sawahMenunggu,
    terhubung,
    error,
    tampilkanSoal,
    bukaJawaban,
    pilihTim: pilihTimBerdasarkanHasil,
    ubahPetak,
  };
}
