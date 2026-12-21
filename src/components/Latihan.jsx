import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icons'
import StatusNotice from './StatusNotice'
import StudentLoginCard from './StudentLoginCard'
import { ambilDaftarLatihan } from '../services/studentApi'
import { useOnlineStatus } from '../utils/network'

const BADGE_VARIANTS = ['barisan-deret', 'fungsi', 'sistem-gerak', 'pergerakan-nasional']

function getBadgeLabel(lesson) {
  if (lesson.bab) {
    const short = lesson.bab.replace(/bab\s*/i, 'B').trim()
    return short.slice(0, 4).toUpperCase() || 'LAT'
  }
  const initials = String(lesson.mapel || 'L')
    .trim()
    .slice(0, 3)
    .toUpperCase()
  return initials || 'LAT'
}

function getStatusInfo(lesson) {
  const count = Number(lesson.jumlahSoal) || 0
  if (count === 0) {
    return { label: 'Kosong', className: 'latihan-status--ongoing' }
  }
  if (lesson.skorTerakhir !== null && lesson.skorTerakhir !== undefined) {
    return { label: 'Selesai', className: 'latihan-status--complete' }
  }
  return { label: 'Baru', className: 'latihan-status--new' }
}

export default function Latihan({
  token,
  activePractice,
  onLogin,
  onAuthExpired,
  onNavigate,
  onResumePractice,
  onStartLesson,
}) {
  const isOnline = useOnlineStatus()
  const [lessons, setLessons] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [emptyNotice, setEmptyNotice] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [startingId, setStartingId] = useState(null)
  const prevOnlineRef = useRef(isOnline)

  const loadLessons = useCallback(async () => {
    if (!token) {
      setLessons([])
      setError('')
      return
    }
    setIsLoading(true)
    setError('')
    try {
      const data = await ambilDaftarLatihan(token)
      setLessons(Array.isArray(data) ? data : [])
    } catch (err) {
      if (err?.status === 401) {
        onAuthExpired?.(err.message)
        return
      }
      setError(err?.message || 'Daftar latihan gagal dimuat. Periksa koneksi internet lalu coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }, [onAuthExpired, token])

  useEffect(() => {
    loadLessons()
  }, [loadLessons])

  // G4: Muat ulang otomatis ketika koneksi internet kembali menyala.
  useEffect(() => {
    const cameBackOnline = !prevOnlineRef.current && isOnline
    prevOnlineRef.current = isOnline
    if (cameBackOnline && token) {
      loadLessons()
    }
  }, [isOnline, loadLessons, token])

  const categories = useMemo(() => {
    const uniqueMapel = [...new Set(lessons.map((item) => item.mapel).filter(Boolean))]
    return ['Semua', ...uniqueMapel]
  }, [lessons])

  const safeCategory = categories.includes(activeCategory) ? activeCategory : 'Semua'

  const visibleLessons = useMemo(() => {
    if (safeCategory === 'Semua') return lessons
    return lessons.filter((lesson) => lesson.mapel === safeCategory)
  }, [lessons, safeCategory])

  async function handleStart(lesson) {
    setEmptyNotice('')
    setError('')
    const count = Number(lesson.jumlahSoal) || 0
    if (count === 0) {
      setEmptyNotice(`"${lesson.judul}": Latihan belum punya soal`)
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
      if (err?.status === 409 || /belum punya soal/i.test(err?.message || '')) {
        setEmptyNotice(`"${lesson.judul}": Latihan belum punya soal`)
      } else {
        setError(err?.message || 'Tidak dapat memulai latihan. Coba lagi.')
      }
    } finally {
      setStartingId(null)
    }
  }

  const savedTotal = Array.isArray(activePractice?.soal) ? activePractice.soal.length : 0
  const savedChecked = activePractice?.answers
    ? Object.values(activePractice.answers).filter((item) => item?.checked).length
    : 0
  const canResume = Boolean(
    activePractice
      && !activePractice.showResult
      && savedTotal > 0
      && savedChecked < savedTotal,
  )

  return (
    <main className="latihan-screen">
      <div className="latihan-content">
        <header className="latihan-heading">
          <h1>Latihan</h1>
          <p>Belajar mandiri tanpa batas waktu. Nilainya tidak masuk rapor.</p>
        </header>

        {!isOnline && (
          <StatusNotice
            variant="error"
            title="Tidak ada koneksi internet"
            message="Koneksi sedang terputus. Nyalakan Wi-Fi atau data seluler untuk memuat daftar latihan."
          />
        )}

        {!token ? (
          <StudentLoginCard
            title="Hubungkan akun siswa"
            description="Masuk dengan kode kelas dan NIS untuk menampilkan daftar latihan dari guru."
            onLogin={onLogin}
          />
        ) : (
          <>
            {categories.length > 1 && (
              <div className="latihan-categories" aria-label="Filter mata pelajaran">
                {categories.map((category) => (
                  <button
                    className={`category-chip${safeCategory === category ? ' is-active' : ''}`}
                    type="button"
                    key={category}
                    aria-pressed={safeCategory === category}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

            {canResume && (
              <section className="continue-practice" aria-labelledby="continue-title">
                <p id="continue-title">Lanjutkan latihan terakhir</p>
                <h2>{activePractice.kuisJudul}</h2>
                <div
                  className="practice-progress"
                  role="progressbar"
                  aria-label={`Progres ${activePractice.kuisJudul}`}
                  aria-valuemin={0}
                  aria-valuemax={savedTotal}
                  aria-valuenow={savedChecked}
                >
                  <span
                    style={{
                      width: `${savedTotal > 0 ? Math.round((savedChecked / savedTotal) * 100) : 0}%`,
                    }}
                  />
                  <strong>
                    {savedChecked}/{savedTotal}
                  </strong>
                </div>
                <button type="button" onClick={onResumePractice}>
                  Lanjutkan
                </button>
              </section>
            )}

            {emptyNotice && (
              <StatusNotice
                variant="warning"
                title="Latihan belum punya soal"
                message={emptyNotice}
                actionLabel="Tutup"
                onAction={() => setEmptyNotice('')}
              />
            )}

            {error && (
              <StatusNotice
                variant="error"
                title="Gagal memuat latihan"
                message={error}
                actionLabel="Coba lagi"
                onAction={loadLessons}
              />
            )}

            <section className="all-practice" aria-labelledby="all-practice-title">
              <h2 id="all-practice-title">Semua latihan</h2>
              {isLoading ? (
                <StatusNotice
                  variant="info"
                  message="Memuat daftar latihan..."
                />
              ) : !error && visibleLessons.length === 0 ? (
                <p className="empty-practice">
                  {lessons.length === 0
                    ? 'Belum ada latihan yang tersedia untuk kelasmu saat ini.'
                    : 'Belum ada latihan untuk mata pelajaran ini.'}
                </p>
              ) : (
                <div className="latihan-list">
                  {visibleLessons.map((lesson, index) => {
                    const count = Number(lesson.jumlahSoal) || 0
                    const statusInfo = getStatusInfo(lesson)
                    const badgeVariant = BADGE_VARIANTS[index % BADGE_VARIANTS.length]
                    const subtitleParts = [
                      lesson.mapel,
                      lesson.bab,
                      count > 0 ? `${count} soal` : 'Latihan belum punya soal',
                    ].filter(Boolean)
                    const isStarting = startingId === lesson.id

                    return (
                      <button
                        className="latihan-item"
                        type="button"
                        key={lesson.id}
                        disabled={isStarting}
                        onClick={() => handleStart(lesson)}
                        aria-label={`${lesson.judul}, ${subtitleParts.join(', ')}, status ${statusInfo.label}`}
                      >
                        <span className={`latihan-badge latihan-badge--${badgeVariant}`}>
                          {getBadgeLabel(lesson)}
                        </span>
                        <span className="latihan-item-copy">
                          <strong>{lesson.judul}</strong>
                          <span>{subtitleParts.join(' · ')}</span>
                        </span>
                        <span className={`latihan-status ${statusInfo.className}`}>
                          {isStarting ? 'Memuat...' : statusInfo.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <nav className="bottom-navigation" aria-label="Navigasi utama">
        <a
          className="nav-item"
          href="#beranda"
          onClick={(event) => {
            event.preventDefault()
            onNavigate('home')
          }}
        >
          <Icon name="home" size={21} />
          <span>Beranda</span>
        </a>
        <a className="nav-item is-active" href="#latihan" aria-current="page">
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
