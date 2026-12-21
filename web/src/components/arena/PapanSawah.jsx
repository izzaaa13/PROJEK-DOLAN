import { warnaTim } from '../../theme/tokens.js';

export default function PapanSawah({
  petak,
  hasilSawahTim = new Map(),
  timTerpilih = null,
  timDiproses = new Set(),
  onPilih,
  disabled = false,
}) {
  const sudahDiproses = timDiproses.has(timTerpilih);
  const adaHasil = hasilSawahTim.has(timTerpilih);
  const benar = adaHasil && hasilSawahTim.get(timTerpilih);
  const tersedia = benar
    ? petak.some((item) => !item.timPemilik)
    : petak.some((item) => item.timPemilik === timTerpilih);

  return (
    <div>
      {!timTerpilih && (
        <p className="petak-hint">Pilih tim pada ringkasan jawaban, lalu klik petak sesuai hasilnya.</p>
      )}
      {timTerpilih && sudahDiproses && (
        <p className="petak-terpilih-info" role="status">Jatah sawah Tim {timTerpilih} untuk soal ini sudah digunakan.</p>
      )}
      {timTerpilih && adaHasil && !sudahDiproses && (
        <p className="petak-terpilih-info" role="status">
          {benar
            ? `Tim ${timTerpilih} menjawab benar. Klik petak kosong untuk memberi 1 sawah.`
            : `Tim ${timTerpilih} menjawab salah. Klik sawah milik tim ini untuk mengambil 1 petak.`}
        </p>
      )}
      {timTerpilih && adaHasil && !sudahDiproses && !tersedia && (
        <p className="petak-hint">
          {benar ? 'Tidak ada petak kosong untuk diberikan.' : `Tim ${timTerpilih} belum memiliki petak.`}
        </p>
      )}
      <div className="papan-sawah">
        {petak.map((p) => {
          const sasaran = benar ? !p.timPemilik : p.timPemilik === timTerpilih;
          const dapatDipilih = !disabled && Boolean(timTerpilih) && adaHasil && !sudahDiproses && sasaran;
          return (
            <button
              key={p.id}
              className={`petak${dapatDipilih ? ' dapat-dipilih' : ''}`}
              type="button"
              title={`Baris ${p.baris}, kolom ${p.kolom}${p.timPemilik ? `: milik Tim ${p.timPemilik}` : ': kosong'}`}
              aria-label={`Petak baris ${p.baris}, kolom ${p.kolom}${p.timPemilik ? `, dimiliki Tim ${p.timPemilik}` : ', kosong'}`}
              disabled={!dapatDipilih}
              onClick={() => onPilih?.(p.id)}
              style={p.timPemilik
                ? { background: warnaTim[p.timPemilik], borderColor: warnaTim[p.timPemilik], color: '#fff' }
                : undefined}
            >
              <span className="petak-isi" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <div className="legenda-tim" style={{ marginTop: 14 }}>
        {Object.entries(warnaTim).map(([tim, warna]) => (
          <span key={tim}><span className="chip-tim" style={{ background: warna }}>{tim}</span> Tim {tim}</span>
        ))}
      </div>
    </div>
  );
}
