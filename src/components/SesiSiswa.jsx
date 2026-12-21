import { useCallback, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { ambilHasilSesi } from '../services/studentApi.js'
import { useOnlineStatus } from '../utils/network.js'
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../utils/storage.js'
import HasilSesi from './HasilSesi.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const CONFIDENCE_OPTIONS = [
  { id: 'ragu', label: 'Ragu' },
  { id: 'cukup', label: 'Cukup' },
  { id: 'yakin', label: 'Yakin' },
]

function getDraftMap(sesiId) {
  const saved = readStorage(STORAGE_KEYS.LIVE, null)
  if (!saved || saved.sesiId !== sesiId || typeof saved.drafts !== 'object') {
    return {}
  }
  return saved.drafts || {}
}

function saveDraftForQuestion(sesiId, soalId, draft) {
  if (!sesiId || !soalId) return
  const drafts = getDraftMap(sesiId)
  drafts[String(soalId)] = draft
  writeStorage(STORAGE_KEYS.LIVE, { sesiId, drafts })
}

export default function SesiSiswa({ siswa, sesi, token, onExit }) {
  const isOnline = useOnlineStatus()
  const [terhubung, setTerhubung] = useState(false)
  const [error, setError] = useState('')
  const [statusSesi, setStatusSesi] = useState(sesi.status)
  const [soalAktif, setSoalAktif] = useState(null)
  const [jawaban, setJawaban] = useState('')
  const [yakin, setYakin] = useState('')
  const [sudahMenjawab, setSudahMenjawab] = useState(false)
  const [umpanBalik, setUmpanBalik] = useState('')
  const [hasil, setHasil] = useState(null)
  const [hasilAkhir, setHasilAkhir] = useState(null)
  const [memuatHasilAkhir, setMemuatHasilAkhir] = useState(false)
  const [errorHasilAkhir, setErrorHasilAkhir] = useState('')
  const [waktuTersisa, setWaktuTersisa] = useState(0)
  const socketRef = useRef(null)
  const rondeRef = useRef('')
  const hasilDimuatRef = useRef(false)
  const hasilSedangDimuatRef = useRef(false)
  const prevOnlineRef = useRef(isOnline)

  const muatHasilAkhir = useCallback(async () => {
    if (hasilDimuatRef.current || hasilSedangDimuatRef.current) return
    hasilSedangDimuatRef.current = true
    setMemuatHasilAkhir(true)
    setErrorHasilAkhir('')
    try {
      const data = await ambilHasilSesi(sesi.id, token)
      setHasilAkhir(data)
      hasilDimuatRef.current = true
      removeStorage(STORAGE_KEYS.LIVE)
    } catch (galat) {
      setErrorHasilAkhir(galat.message || 'Hasil sesi belum dapat dimuat.')
    } finally {
      hasilSedangDimuatRef.current = false
      setMemuatHasilAkhir(false)
    }
  }, [sesi.id, token])

  useEffect(() => {
    hasilDimuatRef.current = false
    hasilSedangDimuatRef.current = false
    setHasilAkhir(null)
    setErrorHasilAkhir('')
  }, [sesi.id])

  // G4: Muat ulang hasil otomatis saat koneksi internet kembali.
  useEffect(() => {
    const cameBackOnline = !prevOnlineRef.current && isOnline
    prevOnlineRef.current = isOnline
    if (cameBackOnline && errorHasilAkhir && !hasilAkhir) {
      muatHasilAkhir()
    }
  }, [errorHasilAkhir, hasilAkhir, isOnline, muatHasilAkhir])

  // G2: Simpan draf jawaban & tingkat keyakinan setiap kali berubah.
  useEffect(() => {
    if (!soalAktif?.soal?.id) return
    saveDraftForQuestion(sesi.id, soalAktif.soal.id, {
      jawaban,
      yakin,
      sudahMenjawab,
    })
  }, [jawaban, sesi.id, soalAktif?.soal?.id, sudahMenjawab, yakin])

  useEffect(() => {
    const socket = io(API_URL, { auth: { token } })
    socketRef.current = socket
    socket.on('connect', () => {
      setError('')
      socket.emit('sesi:gabung', { kodeRoom: sesi.kodeRoom }, (respons) => {
        if (!respons?.ok) {
          setError(respons?.pesan || 'Tidak dapat bergabung ke sesi realtime.')
          return
        }
        setTerhubung(true)
      })
    })
    socket.on('connect_error', (galat) => {
      setTerhubung(false)
      setError(galat.message || 'Koneksi realtime gagal.')
    })
    socket.on('disconnect', () => setTerhubung(false))
    socket.on('sesi:status', ({ status }) => setStatusSesi(status))
    socket.on('soal:tampil', (payload) => {
      const rondeBaru = `${payload.soal.id}:${payload.endsAt}`
      const soalBerubah = rondeRef.current !== rondeBaru
      rondeRef.current = rondeBaru
      setSoalAktif({
        ...payload,
        waktuMulaiLokal: Date.now(),
        waktuAwalMs: payload.waktuTersisaMs,
      })
      if (soalBerubah) {
        // G2: Pulihkan pilihan jawaban & keyakinan apabila siswa kembali dari tombol Home.
        const savedDraft = getDraftMap(sesi.id)[String(payload.soal.id)]
        setJawaban(savedDraft?.jawaban ?? '')
        setYakin(savedDraft?.yakin ?? '')
        setSudahMenjawab(Boolean(savedDraft?.sudahMenjawab))
        setUmpanBalik(
          savedDraft?.sudahMenjawab
            ? 'Jawabanmu sudah tersimpan. Tunggu dosen membuka pembahasan.'
            : '',
        )
        setHasil(null)
      }
    })
    socket.on('soal:diterima', () => {
      setSudahMenjawab(true)
      setUmpanBalik('Jawabanmu sudah tersimpan. Tunggu dosen membuka pembahasan.')
    })
    socket.on('soal:buka', (payload) => setHasil(payload))
    socket.on('sesi:hasil-siap', muatHasilAkhir)
    socket.on('sesi:selesai', () => setStatusSesi('selesai'))

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [muatHasilAkhir, sesi.kodeRoom, sesi.id, token])

  useEffect(() => {
    if (!soalAktif || hasil) return undefined
    const perbaruiWaktu = () => {
      const sudahLewat = Date.now() - soalAktif.waktuMulaiLokal
      setWaktuTersisa(Math.max(0, Math.ceil((soalAktif.waktuAwalMs - sudahLewat) / 1000)))
    }
    perbaruiWaktu()
    const timer = window.setInterval(perbaruiWaktu, 250)
    return () => window.clearInterval(timer)
  }, [hasil, soalAktif])

  function kirimJawaban(event) {
    event.preventDefault()
    if (!soalAktif || !jawaban || sudahMenjawab || waktuTersisa <= 0) return

    const basePayload = soalAktif.soal.tipe === 'isian'
      ? { soalId: soalAktif.soal.id, isian: jawaban }
      : { soalId: soalAktif.soal.id, opsiId: Number(jawaban) }
    // C6: Sertakan tingkat keyakinan bila dipilih (opsional, tidak menghambat pengiriman).
    const dataJawaban = yakin ? { ...basePayload, yakin } : basePayload

    const socket = socketRef.current
    if (!socket?.connected) {
      setError('Koneksi realtime terputus. Pastikan internet aktif lalu coba kirim kembali.')
      return
    }
    socket.emit('soal:jawab', dataJawaban, (respons) => {
      if (!respons?.ok) {
        setUmpanBalik(respons?.pesan || 'Jawaban belum dapat dikirim.')
        return
      }
      setSudahMenjawab(true)
      setUmpanBalik('Jawaban terkirim. Tunggu dosen membuka pembahasan.')
    })
  }

  function handleExit() {
    removeStorage(STORAGE_KEYS.LIVE)
    onExit()
  }

  const soal = soalAktif?.soal
  const sudahSelesai = statusSesi === 'selesai'
  const inputDisabled = sudahMenjawab || waktuTersisa <= 0 || Boolean(hasil)
  const jawabanBenar = Boolean(hasil && jawaban && soal && (soal.tipe === 'isian'
    ? hasil.kunciTeks.split(' / ').some((teks) => teks.trim().toLowerCase() === jawaban.trim().toLowerCase())
    : soal.opsi.some((opsi) => opsi.id === Number(jawaban) && opsi.huruf === hasil.kunciHuruf)))

  if (hasilAkhir) {
    return <HasilSesi hasil={hasilAkhir} siswa={siswa} onHome={handleExit} />
  }

  if (memuatHasilAkhir || errorHasilAkhir) {
    return (
      <main className="quiz-screen">
        <section className="quiz-content" aria-labelledby="final-result-loading">
          <h1 id="final-result-loading">Hasil sesi</h1>
          {memuatHasilAkhir && <p className="quiz-instruction">Menyiapkan hasil dan peringkat sesi...</p>}
          {errorHasilAkhir && (
            <>
              <p className="quiz-instruction is-incorrect" role="alert">{errorHasilAkhir}</p>
              <button className="enter-arena-button" type="button" onClick={muatHasilAkhir}>
                Coba lagi
              </button>
            </>
          )}
          <button className="live-exit-button" type="button" onClick={handleExit}>
            Kembali ke beranda
          </button>
        </section>
      </main>
    )
  }

  const confidenceSelector = (
    <section className="live-confidence" aria-labelledby="live-confidence-label">
      <p id="live-confidence-label" className="live-confidence-label">
        Tingkat keyakinan (opsional)
      </p>
      <div className="live-confidence-grid" role="group" aria-labelledby="live-confidence-label">
        {CONFIDENCE_OPTIONS.map((option) => {
          const isSelected = yakin === option.id
          return (
            <button
              key={option.id}
              type="button"
              className={`live-confidence-btn${isSelected ? ' is-selected' : ''}`}
              aria-pressed={isSelected}
              disabled={inputDisabled}
              onClick={() => setYakin((prev) => (prev === option.id ? '' : option.id))}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </section>
  )

  return (
    <main className="quiz-screen">
      <section className="quiz-content" aria-labelledby="live-session-title">
        <header className="quiz-header">
          <span>{sesi.nama} · {sesi.kodeRoom}</span>
          <span>{siswa?.nama} · Tim {siswa?.tim || '-'}</span>
        </header>

        {!isOnline && (
          <p className="quiz-instruction is-incorrect" role="alert">
            Tidak ada koneksi internet. Pilihanmu tetap tersimpan sementara di perangkat.
          </p>
        )}

        <div className="question-card">
          <p className="live-status"><span />{terhubung ? 'Terhubung ke sesi dosen' : 'Menghubungkan ke sesi...'}</p>
          <h1 id="live-session-title">{sesi.kuisJudul}</h1>
          {soalAktif && (
            <p>Soal {soalAktif.nomor}/{soalAktif.total} · {waktuTersisa} detik</p>
          )}
        </div>

        {error && <p className="quiz-instruction is-incorrect" role="alert">{error}</p>}
        {sudahSelesai ? (
          <p className="quiz-instruction">Sesi telah diselesaikan oleh dosen.</p>
        ) : !soal ? (
          <p className="quiz-instruction">
            {statusSesi === 'berlangsung'
              ? 'Menunggu dosen menampilkan soal berikutnya...'
              : 'Kamu sudah bergabung. Soal akan muncul setelah dosen memulai sesi.'}
          </p>
        ) : (
          <>
            <section className="question-card">
              <h2>{soal.teks}</h2>
            </section>
            {soal.tipe === 'isian' ? (
              <form className="room-form" onSubmit={kirimJawaban}>
                <label className="field-label" htmlFor="answer-input">Jawaban</label>
                <input
                  className="nickname-input"
                  id="answer-input"
                  value={jawaban}
                  onChange={(event) => setJawaban(event.target.value)}
                  disabled={inputDisabled}
                />
                {confidenceSelector}
                <button
                  className="enter-arena-button live-submit-button"
                  type="submit"
                  disabled={!jawaban.trim() || inputDisabled}
                >
                  Kirim jawaban
                </button>
              </form>
            ) : (
              <div className="live-answer-block">
                <div className="quiz-answers" aria-label="Pilihan jawaban">
                  {soal.opsi.map((opsi) => (
                    <button
                      className={`quiz-answer quiz-answer--${opsi.huruf.toLowerCase()}${Number(jawaban) === opsi.id ? ' is-selected' : ''}`}
                      type="button"
                      key={opsi.id}
                      aria-pressed={Number(jawaban) === opsi.id}
                      disabled={inputDisabled}
                      onClick={() => setJawaban(String(opsi.id))}
                    >
                      <span className="answer-letter">{opsi.huruf}</span>
                      <span className="answer-value">{opsi.teks}</span>
                    </button>
                  ))}
                </div>
                {confidenceSelector}
                <button
                  className="enter-arena-button live-submit-button"
                  type="button"
                  disabled={!jawaban || inputDisabled}
                  onClick={kirimJawaban}
                >
                  Kirim jawaban
                </button>
              </div>
            )}
            {umpanBalik && <p className="quiz-instruction" role="status">{umpanBalik}</p>}
            {waktuTersisa === 0 && !hasil && (
              <p className="quiz-instruction">Waktu habis. Tunggu dosen membuka pembahasan.</p>
            )}
            {hasil && (
              <div className={`quiz-instruction${jawabanBenar ? ' is-correct' : ' is-incorrect'}`} role="status">
                <strong>{jawaban ? (jawabanBenar ? 'Jawabanmu benar.' : 'Jawabanmu belum tepat.') : 'Waktu habis.'} Jawaban benar: {hasil.kunciHuruf ? `${hasil.kunciHuruf}. ` : ''}{hasil.kunciTeks}</strong>
                {hasil.pembahasan && <p>{hasil.pembahasan}</p>}
              </div>
            )}
          </>
        )}

        <button className="live-exit-button" type="button" onClick={handleExit}>
          Kembali ke beranda
        </button>
      </section>
    </main>
  )
}
