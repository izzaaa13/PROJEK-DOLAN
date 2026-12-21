import { useCallback, useEffect, useState } from 'react';
import Hitungmundur from './Hitungmundur.jsx';

// Menampilkan soal sesi satu per satu di smartboard dengan navigasi manual.
export default function PanelSoal({
  soal,
  sesiAktif = false,
  bolehNavigasi = true,
  soalDibukaId = null,
  onSoalTampil,
  onBukaJawaban,
}) {
  const [indeks, setIndeks] = useState(0);
  const sekarang = soal[indeks];
  const [soalLokalDibukaId, setSoalLokalDibukaId] = useState(null);
  const tampilJawaban = Boolean(sekarang && (
    soalDibukaId === sekarang.id || soalLokalDibukaId === sekarang.id
  ));

  const pindah = useCallback((arah) => {
    if (!bolehNavigasi) return;
    setIndeks((i) => Math.min(Math.max(i + arah, 0), soal.length - 1));
  }, [bolehNavigasi, soal.length]);

  const bukaJawaban = useCallback(() => {
    if (tampilJawaban) return;
    if (sekarang) setSoalLokalDibukaId(sekarang.id);
    if (sesiAktif) onBukaJawaban?.();
  }, [onBukaJawaban, sesiAktif, sekarang, tampilJawaban]);

  useEffect(() => {
    if (sekarang && sesiAktif) onSoalTampil?.(sekarang.id);
  }, [sekarang?.id, sesiAktif, onSoalTampil]);

  // Pintasan keyboard: ← → untuk pindah soal, spasi untuk membuka jawaban.
  useEffect(() => {
    function tekan(e) {
      if (e.key === 'ArrowRight') pindah(1);
      if (e.key === 'ArrowLeft') pindah(-1);
      if (e.key === ' ') {
        e.preventDefault();
        bukaJawaban();
      }
    }
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [bukaJawaban, pindah]);

  if (!sekarang) return <div className="kosong">Sesi ini belum punya soal.</div>;

  const kunciIsian = sekarang.opsi.filter((o) => o.kunci).map((o) => o.teks).join(' / ');

  return (
    <div className="panel-soal">
      <div className="baris" style={{ alignItems: 'flex-end' }}>
        <div>
          <div className="redup">Soal {indeks + 1} dari {soal.length} · {sekarang.bloom}</div>
        </div>
        <span className="spasi" />
        <Hitungmundur
          key={sekarang.id}
          detik={sekarang.durasiDetik}
          berhenti={!sesiAktif || tampilJawaban}
          onHabis={bukaJawaban}
        />
      </div>

      <div className="teks-soal">{sekarang.teks}</div>

      {sekarang.tipe === 'isian' ? (
        <div className="opsi-arena" style={{ justifyContent: 'center' }}>
          {tampilJawaban ? `Jawaban: ${kunciIsian}` : 'Soal isian — siswa mengetik jawabannya'}
        </div>
      ) : (
        <div className="grid-opsi">
          {sekarang.opsi.map((o) => (
            <div key={o.id}
              className={`opsi-arena ${tampilJawaban && o.kunci ? 'benar' : ''} ${tampilJawaban && !o.kunci ? 'redam' : ''}`}>
              <span className="huruf">{o.huruf}</span>
              <span>{o.teks}</span>
            </div>
          ))}
        </div>
      )}

      {tampilJawaban && sekarang.pembahasan && (
        <div className="pembahasan"><strong>Pembahasan:</strong> {sekarang.pembahasan}</div>
      )}

      <div className="baris">
        <button className="tombol besar" onClick={() => pindah(-1)} disabled={indeks === 0 || !bolehNavigasi}>← Sebelumnya</button>
        <button className="tombol besar" onClick={bukaJawaban} disabled={tampilJawaban}>
          {tampilJawaban ? 'Jawaban dibuka' : 'Tampilkan jawaban'}
        </button>
        <button className="tombol besar primer" onClick={() => pindah(1)} disabled={indeks === soal.length - 1 || !bolehNavigasi}>
          Berikutnya →
        </button>
      </div>
      {!bolehNavigasi && (
        <p className="redup kecil" role="status">
          Proses perubahan sawah untuk setiap tim sebelum pindah soal.
        </p>
      )}
    </div>
  );
}
