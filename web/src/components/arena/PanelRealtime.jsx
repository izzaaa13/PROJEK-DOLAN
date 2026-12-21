import { warnaTim } from '../../theme/tokens.js';

export default function PanelRealtime({
  peserta,
  jawaban,
  petak,
  perTim = false,
  hasilSawahTim = new Map(),
  timTerpilih,
  timDiproses = new Set(),
  onPilihTim,
  tampilkanKontrol = false,
  terhubung,
  error,
}) {
  const jawabanSiswa = new Map(jawaban.map((item) => [item.siswaId, item]));
  const timMap = new Map();
  const tampilkanJumlahSawah = Array.isArray(petak);

  peserta.forEach((siswa) => {
    const tim = siswa.tim || 'Tanpa tim';
    const ringkasan = timMap.get(tim) || {
      anggota: 0,
      jawaban: 0,
      jumlahPetak: 0,
    };
    ringkasan.anggota += 1;
    timMap.set(tim, ringkasan);
  });

  jawaban.forEach((item) => {
    const ringkasan = timMap.get(item.tim || 'Tanpa tim');
    if (ringkasan) ringkasan.jawaban += 1;
  });

  (petak || []).forEach((item) => {
    const ringkasan = timMap.get(item.timPemilik);
    if (ringkasan) ringkasan.jumlahPetak += 1;
  });
  const petakKosong = (petak || []).filter((item) => !item.timPemilik).length;

  return (
    <section className="kartu" aria-labelledby="realtime-title" style={{ marginTop: 16 }}>
      <div className="baris">
        <h2 id="realtime-title">{perTim ? 'Status tim' : 'Peserta sesi'}</h2>
        <span className="spasi" />
        <span className="lencana">{jawaban.length} dari {peserta.length} siswa menjawab</span>
        <span
          className="lencana"
          style={{
            background: terhubung ? '#214b3a' : '#3f351c',
            color: terhubung ? '#9fe3cb' : '#f5d98e',
          }}
        >
          {terhubung ? 'Realtime aktif' : 'Menghubungkan...'}
        </span>
      </div>
      {error && <p role="alert" style={{ color: 'var(--merah, #b42318)' }}>{error}</p>}
      {peserta.length === 0 ? (
        <p className="redup">Belum ada siswa yang bergabung.</p>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {perTim
            ? [...timMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([tim, ringkasan]) => (
              <div className="baris" key={tim}>
                <strong className="chip-tim" style={{ background: warnaTim[tim] || '#566174' }}>
                  {tim === 'Tanpa tim' ? tim : `Tim ${tim}`}
                </strong>
                <span className="redup">{ringkasan.anggota} siswa · {ringkasan.jawaban} menjawab</span>
                <span className="spasi" />
                {tampilkanJumlahSawah && <span>{ringkasan.jumlahPetak} sawah</span>}
                {hasilSawahTim.has(tim) && (
                  <span className="jawaban-realtime">
                    Hasil pertama: {hasilSawahTim.get(tim) ? 'Benar' : 'Salah'}
                  </span>
                )}
                {tampilkanKontrol && onPilihTim && (
                  <button
                    className="tombol kecil"
                    type="button"
                    aria-pressed={timTerpilih === tim}
                    disabled={
                      !hasilSawahTim.has(tim)
                      || timDiproses.has(tim)
                      || (hasilSawahTim.get(tim) ? petakKosong === 0 : ringkasan.jumlahPetak === 0)
                    }
                    onClick={() => onPilihTim(tim)}
                  >
                    {timDiproses.has(tim)
                      ? 'Sudah diproses'
                      : timTerpilih === tim
                        ? 'Tim dipilih'
                        : !hasilSawahTim.has(tim)
                          ? 'Menunggu jawaban'
                          : hasilSawahTim.get(tim)
                            ? petakKosong ? 'Pilih petak' : 'Tidak ada petak kosong'
                            : ringkasan.jumlahPetak ? 'Pilih petak' : 'Belum punya sawah'}
                  </button>
                )}
              </div>
            ))
            : peserta.map((siswa) => {
              const jawabanTerakhir = jawabanSiswa.get(siswa.siswaId);
              return (
                <div className="baris" key={siswa.siswaId}>
                  <strong>{siswa.nama}</strong>
                  <span className="redup">Tim {siswa.tim || '-'}</span>
                  <span className="spasi" />
                  <span className="redup">{siswa.poin} poin</span>
                  <span
                    className="jawaban-realtime"
                    title={jawabanTerakhir?.teksJawaban || undefined}
                  >
                    {jawabanTerakhir
                      ? `${jawabanTerakhir.teksJawaban ? `${jawabanTerakhir.teksJawaban} · ` : ''}${jawabanTerakhir.benar ? 'Benar' : 'Kurang tepat'}`
                      : 'Menunggu jawaban'}
                  </span>
                </div>
              );
            })}
        </div>
      )}
    </section>
  );
}
