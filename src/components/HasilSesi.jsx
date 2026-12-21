import './HasilSesi.css'

export default function HasilSesi({ hasil, siswa, onHome }) {
  const peringkatTim = hasil.peringkat?.jenis === 'tim'
  const daftarPeringkat = Array.isArray(hasil.peringkat?.daftar) ? hasil.peringkat.daftar : []

  // D2: Pastikan Benar + Salah + Tidak terjawab selalu sama dengan total seluruh soal.
  const jumlahBenar = Math.max(0, Number(hasil.jumlahBenar) || 0)
  const jumlahSalah = Math.max(0, Number(hasil.jumlahSalah) || 0)
  const rawTotal = Number(hasil.jumlahSoal) || 0
  const totalDijawab = jumlahBenar + jumlahSalah
  const totalSoal = Math.max(rawTotal, totalDijawab)
  const tidakTerjawab = Math.max(0, totalSoal - totalDijawab)

  // D3: Pastikan peringkat siswa/tim tampil konsisten.
  const myRow = daftarPeringkat.find((baris) => baris.saya)
  const peringkatSaya = hasil.peringkatSaya ?? myRow?.peringkat ?? null
  const jumlahPeserta = Number(hasil.peringkat?.jumlahPeserta) || daftarPeringkat.length

  return (
    <main className="live-result">
      <div className="live-result-content">
        <header className="live-result-header">
          <div>
            <p className="live-result-eyebrow">{hasil.sesi?.kuisJudul}</p>
            <h1>Hasil sesi</h1>
            <p>{hasil.sesi?.nama}</p>
          </div>
          <span className="live-result-check" aria-hidden="true">✓</span>
        </header>

        <section className="live-result-summary" aria-label="Ringkasan jawaban">
          <h2>{siswa?.nama || 'Siswa'}, sesi selesai!</h2>
          <p>{totalSoal} soal · Tim {hasil.tim || '-'} · {Number(hasil.poin) || 0} poin</p>
          <div className="live-result-stats">
            <div className="live-result-stat is-correct">
              <strong>{jumlahBenar}</strong>
              <span>Benar</span>
            </div>
            <div className="live-result-stat is-incorrect">
              <strong>{jumlahSalah}</strong>
              <span>Salah</span>
            </div>
            <div className="live-result-stat is-unanswered">
              <strong>{tidakTerjawab}</strong>
              <span>Tidak terjawab</span>
            </div>
          </div>
          <p className="live-result-total-check">
            Total: {jumlahBenar} + {jumlahSalah} + {tidakTerjawab} = {totalSoal} soal
          </p>
        </section>

        <section className="live-result-ranking" aria-labelledby="live-ranking-title">
          <div className="live-result-ranking-heading">
            <div>
              <h2 id="live-ranking-title">{peringkatTim ? 'Peringkat tim sawah' : 'Peringkat sesi'}</h2>
              <p>
                {jumlahPeserta} {peringkatTim ? 'tim' : 'siswa'} dalam sesi ini
                {peringkatSaya ? ` · Posisimu #${peringkatSaya}` : ''}
              </p>
            </div>
            {peringkatSaya && (
              <span
                className="live-result-place"
                aria-label={`Peringkat kamu nomor ${peringkatSaya}`}
              >
                #{peringkatSaya}
              </span>
            )}
          </div>

          {daftarPeringkat.length > 0 ? (
            <ol className="live-result-list">
              {daftarPeringkat.map((baris) => (
                <li
                  className={baris.saya ? 'is-me' : ''}
                  key={peringkatTim ? baris.tim : baris.siswaId}
                  aria-current={baris.saya ? 'true' : undefined}
                >
                  <span className="live-result-number">{baris.peringkat}</span>
                  <span className="live-result-name">
                    <strong>
                      {peringkatTim ? `Tim ${baris.tim}` : baris.nama}
                      {baris.saya && (
                        <span className="live-result-you">
                          {peringkatTim ? 'Tim kamu' : 'Kamu'}
                        </span>
                      )}
                    </strong>
                    {!peringkatTim && <small>{baris.tim ? `Tim ${baris.tim}` : 'Belum ada tim'}</small>}
                    {peringkatTim && <small>{baris.jumlahSiswa} siswa</small>}
                  </span>
                  <strong className="live-result-score">
                    {peringkatTim ? `${baris.jumlahSawah} sawah` : `${baris.poin} poin`}
                  </strong>
                </li>
              ))}
            </ol>
          ) : (
            <p className="live-result-empty">Belum ada peserta lain dalam sesi ini.</p>
          )}
        </section>

        <button className="live-result-home" type="button" onClick={onHome}>
          Kembali ke beranda
        </button>
      </div>
    </main>
  )
}
