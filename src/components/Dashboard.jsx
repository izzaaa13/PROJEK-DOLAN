import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from './Icons'
import { ambilBeranda, ambilDaftarLatihan } from '../services/studentApi'
import { inisialNama } from '../utils/format'
import { useOnlineStatus } from '../utils/network'

function StatCard({ title, value, note, progress, color }) {
  const safeProgress = Math.min(100, Math.max(0, Number(progress) || 0))
  return (
    <article className="stat-card">
      <h3>{title}</h3>
      <strong className="stat-value">{value}</strong>
      <div className="stat-track" aria-hidden="true">
        <span style={{ width: `${safeProgress}%`, backgroundColor: color }} />
      </div>
      <p className="stat-note" style={{ color }}>
        {note}
      </p>
    </article>
  )
}

function LessonCard({ badge, title, detail, color, buttonLabel = 'Main', onClick, disabled }) {
  return (
    <article className="lesson-card">
      <span className={`lesson-badge ${color}`}>{badge}</span>
      <div className="lesson-copy">
        <h3>{title}</h3>
        <p>{detail}</p>
      </div>
      <button className="play-button" type="button" onClick={onClick} disabled={disabled}>
        {buttonLabel}
      </button>
    </article>
  )
}

export default function Dashboard({
  student,
  token,
  activePractice,
  onJoin,
  onNavigate,
  onAuthExpired,
  onResumePractice,
  onStartLesson,
}) {
  const isOnline = useOnlineStatus()
  const [beranda, setBeranda] = useState(null)
  const [latihanPreview, setLatihanPreview] = useState([])
  const [loadError, setLoadError] = useState('')
  const [startingId, setStartingId] = useState(null)
  const prevOnlineRef = useRef(isOnline)

  const loadData = useCallback(async () => {
    if (!token) {
      setBeranda(null)
      setLatihanPreview([])
      setLoadError('')
      return
    }
    setLoadError('')
    try {
      const [dataBeranda, dataLatihan] = await Promise.all([
        ambilBeranda(token),
        ambilDaftarLatihan(token),
      ])
      setBeranda(dataBeranda)
      setLatihanPreview(Array.isArray(dataLatihan) ? dataLatihan.slice(0, 2) : [])
    } catch (err) {
      if (err?.status === 401) {
        onAuthExpired?.(err.message)
        return
      }
      setLoadError(err?.message || 'Gagal memperbarui data beranda.')
    }
  }, [onAuthExpired, token])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    const cameBackOnline = !prevOnlineRef.current && isOnline
    prevOnlineRef.current = isOnline
    if (cameBackOnline && token) {
      loadData()
    }
  }, [isOnline, loadData, token])

  async function handleStart(lesson) {
    setLoadError('')
    if ((Number(lesson.jumlahSoal) || 0) === 0) {
      setLoadError(`"${lesson.judul}": Latihan belum punya soal`)
      return
    }
    setStartingId(lesson.id)
    try {
      await onStartLesson(lesson)
    } catch (err) {
      if (err?.status === 401) {
        onAuthExpired?.(err.message)
        return
      }
      setLoadError(err?.message || 'Tidak dapat memulai latihan.')
    } finally {
      setStartingId(null)
    }
  }

  const displayStudent = beranda?.siswa || student
  const nama = displayStudent?.nama || 'Siswa DOLAN'
  const stats = beranda?.statistik
  const sesiAktif = beranda?.sesiBerlangsung?.[0] || null
  const savedTotal = Array.isArray(activePractice?.soal) ? activePractice.soal.length : 0
  const savedChecked = activePractice?.answers
    ? Object.values(activePractice.answers).filter((item) => item?.checked).length
    : 0
  const hasResume = Boolean(activePractice && !activePractice.showResult && savedTotal > 0 && savedChecked < savedTotal)

  return (
    <main className="dashboard" id="beranda">
      <div className="dashboard-content">
        <header className="student-header">
          <div className="student-avatar" aria-hidden="true">
            {inisialNama(nama)}
          </div>
          <div className="student-greeting">
            <p className="student-class">
              {displayStudent ? `${displayStudent.kelas} · Tim ${displayStudent.tim || '-'}` : 'Belum terhubung ke kelas'}
            </p>
            <h1>Hai, {nama}</h1>
          </div>
          <button
            className="notification-icon"
            type="button"
            aria-label={displayStudent ? 'Buka profil akun' : 'Masuk akun siswa'}
            onClick={() => onNavigate('profile')}
          >
            <Icon name="bell" size={21} />
            {sesiAktif && <span />}
          </button>
        </header>

        {!isOnline && (
          <p className="inline-banner is-error" role="alert">
            Tidak ada koneksi internet. Beberapa data mungkin belum terbaru.
          </p>
        )}

        {loadError && (
          <div className="inline-banner is-error" role="alert">
            <span>{loadError}</span>
            {token && (
              <button type="button" onClick={loadData}>Coba lagi</button>
            )}
          </div>
        )}

        <section className="class-challenge" aria-labelledby="challenge-title">
          <p className="live-status">
            <span />
            {sesiAktif ? `Sesi berlangsung · Room ${sesiAktif.kodeRoom}` : 'Sesi kelas dari dosen'}
          </p>
          <h2 id="challenge-title">
            {sesiAktif ? sesiAktif.nama : (
              <>
                Gabung ke kuis
                <br />
                yang sedang berlangsung
              </>
            )}
          </h2>
          <p className="challenge-detail">
            {sesiAktif
              ? sesiAktif.kuisJudul
              : 'Masukkan kode kelas, NIS, dan kode room untuk mulai.'}
          </p>
          <button className="join-button" type="button" onClick={onJoin}>
            <span>Gabung sekarang</span>
            <span className="join-arrow">
              <Icon name="arrow" size={19} />
            </span>
          </button>
        </section>

        <button className="room-card" type="button" onClick={onJoin}>
          <span className="room-icon">
            <Icon name="qr" size={22} />
          </span>
          <span className="room-copy">
            <strong>Kode room dari dosen?</strong>
            <span>Masukkan kode yang tampil di layar dosen</span>
          </span>
          <Icon name="arrow" size={19} />
        </button>

        <section className="stats-grid" aria-label="Statistik belajar">
          <StatCard
            title="Poin sesi"
            value={stats ? stats.poinSesi : '-'}
            note={stats ? `${stats.sesiDiikuti} sesi diikuti` : 'Masuk untuk lihat'}
            progress={stats ? Math.min(100, stats.poinSesi) : 0}
            color="#ff9c54"
          />
          <StatCard
            title="Latihan"
            value={stats ? stats.latihanSelesai : '-'}
            note={stats ? `${stats.jumlahJawaban} jawaban` : 'Masuk untuk lihat'}
            progress={stats ? Math.min(100, stats.latihanSelesai * 20) : 0}
            color="#30c4b0"
          />
          <StatCard
            title="Akurasi"
            value={stats ? `${stats.akurasi}%` : '-'}
            note={stats ? 'Semua jawaban' : 'Masuk untuk lihat'}
            progress={stats ? stats.akurasi : 0}
            color="#4779f5"
          />
        </section>

        <section className="practice-section" id="latihan">
          <div className="section-heading">
            <h2>Latihan mandiri</h2>
            <a
              href="#latihan"
              onClick={(event) => {
                event.preventDefault()
                onNavigate('lessons')
              }}
            >
              Semua
            </a>
          </div>
          <div className="lesson-list">
            {hasResume && (
              <LessonCard
                badge="LANJ"
                title={activePractice.kuisJudul}
                detail={`Lanjutkan progres ${savedChecked}/${savedTotal} soal`}
                color="lesson-badge--orange"
                buttonLabel="Lanjut"
                onClick={onResumePractice}
              />
            )}

            {latihanPreview.length > 0 ? (
              latihanPreview.map((lesson, index) => {
                const count = Number(lesson.jumlahSoal) || 0
                const parts = [
                  lesson.mapel,
                  count > 0 ? `${count} soal` : 'Latihan belum punya soal',
                ].filter(Boolean)
                return (
                  <LessonCard
                    key={lesson.id}
                    badge={lesson.bab ? lesson.bab.replace(/bab\s*/i, 'B').slice(0, 4).toUpperCase() : 'LAT'}
                    title={lesson.judul}
                    detail={parts.join(' · ')}
                    color={index % 2 === 0 ? 'lesson-badge--mint' : 'lesson-badge--orange'}
                    buttonLabel={startingId === lesson.id ? '...' : 'Main'}
                    disabled={startingId === lesson.id}
                    onClick={() => handleStart(lesson)}
                  />
                )
              })
            ) : !hasResume && (
              <article className="lesson-card lesson-card--empty">
                <div className="lesson-copy">
                  <h3>{token ? 'Belum ada latihan tersedia' : 'Masuk untuk melihat latihan'}</h3>
                  <p>
                    {token
                      ? 'Buka menu Latihan untuk memeriksa ulang daftar dari guru.'
                      : 'Masuk dengan kode kelas dan NIS di menu Latihan atau Profil.'}
                  </p>
                </div>
                <button
                  className="play-button"
                  type="button"
                  onClick={() => onNavigate('lessons')}
                >
                  Buka
                </button>
              </article>
            )}
          </div>
        </section>
      </div>

      <nav className="bottom-navigation" aria-label="Navigasi utama">
        <a className="nav-item is-active" href="#beranda" aria-current="page">
          <Icon name="home" size={21} />
          <span>Beranda</span>
        </a>
        <a
          className="nav-item"
          href="#latihan"
          onClick={(event) => {
            event.preventDefault()
            onNavigate('lessons')
          }}
        >
          <Icon name="book" size={21} />
          <span>Latihan</span>
        </a>
        <a
          className="nav-item"
          href="#peringkat"
          onClick={(event) => {
            event.preventDefault()
            onNavigate('ranking')
          }}
        >
          <Icon name="trophy" size={21} />
          <span>Peringkat</span>
        </a>
        <a
          className="nav-item"
          href="#profil"
          onClick={(event) => {
            event.preventDefault()
            onNavigate('profile')
          }}
        >
          <Icon name="user" size={21} />
          <span>Profil</span>
        </a>
      </nav>
    </main>
  )
}
