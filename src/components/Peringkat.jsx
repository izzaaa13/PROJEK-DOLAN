import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icons'
import StatusNotice from './StatusNotice'
import StudentLoginCard from './StudentLoginCard'
import { ambilPeringkat } from '../services/studentApi'
import { inisialNama } from '../utils/format'
import { useOnlineStatus } from '../utils/network'

const PERIOD_OPTIONS = [
  { id: 'minggu', label: 'Minggu ini' },
  { id: 'bulan', label: 'Bulan ini' },
  { id: 'semua', label: 'Semua' },
]

const PODIUM_COLORS = ['orange', 'mint', 'lavender']

function formatPoints(points) {
  return new Intl.NumberFormat('id-ID').format(Number(points) || 0)
}

function PodiumItem({ entry, rank }) {
  if (!entry) return null

  return (
    <article
      className={`podium-item podium-item--${rank}`}
      aria-label={`Peringkat ${entry.peringkat}: ${entry.displayName}`}
    >
      <div
        className={`podium-avatar podium-avatar--${entry.color}${entry.isCurrent ? ' is-current-user' : ''}`}
      >
        {entry.initials}
      </div>
      <strong className="podium-name">
        {entry.displayName}
        {entry.isCurrent && <span className="podium-you-badge">Kamu</span>}
      </strong>
      <span className="podium-points">{formatPoints(entry.poin)} poin</span>
      <div className={`podium-step podium-step--${rank}`} aria-hidden="true">
        {entry.peringkat}
      </div>
    </article>
  )
}

export default function Peringkat({
  student,
  token,
  hidden,
  onLogin,
  onAuthExpired,
  onNavigate,
}) {
  const isOnline = useOnlineStatus()
  const [category, setCategory] = useState('siswa')
  const [period, setPeriod] = useState('minggu')
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const prevOnlineRef = useRef(isOnline)

  const loadRanking = useCallback(async () => {
    if (!token) {
      setData(null)
      setError('')
      return
    }
    setIsLoading(true)
    setError('')
    try {
      const result = await ambilPeringkat(period, token)
      setData(result)
    } catch (err) {
      if (err?.status === 401) {
        onAuthExpired?.(err.message)
        return
      }
      setError(err?.message || 'Data peringkat gagal dimuat. Periksa koneksi internet lalu coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }, [onAuthExpired, period, token])

  useEffect(() => {
    loadRanking()
  }, [loadRanking])

  // G4: Muat ulang otomatis ketika koneksi internet kembali menyala.
  useEffect(() => {
    const cameBackOnline = !prevOnlineRef.current && isOnline
    prevOnlineRef.current = isOnline
    if (cameBackOnline && token) {
      loadRanking()
    }
  }, [isOnline, loadRanking, token])

  const normalizedEntries = useMemo(() => {
    if (!data) return []
    if (category === 'tim') {
      const teams = Array.isArray(data.tim) ? [...data.tim] : []
      teams.sort((a, b) => (Number(b.poin) || 0) - (Number(a.poin) || 0))
      return teams.map((item, index) => ({
        key: `tim-${item.tim}`,
        peringkat: item.peringkat ?? index + 1,
        displayName: `Tim ${item.tim}`,
        subtitle: `${Number(item.jumlahSiswa) || 0} siswa`,
        initials: item.tim,
        poin: Number(item.poin) || 0,
        isCurrent: Boolean(student?.tim && item.tim === student.tim),
        color: PODIUM_COLORS[index % PODIUM_COLORS.length],
      }))
    }

    const students = Array.isArray(data.siswa) ? [...data.siswa] : []
    students.sort((a, b) => (Number(b.poin) || 0) - (Number(a.poin) || 0))
    return students.map((item, index) => {
      const isCurrent = Boolean(item.saya || (student?.id && item.id === student.id))
      return {
        key: `siswa-${item.id}`,
        peringkat: item.peringkat ?? index + 1,
        displayName: item.nama,
        subtitle: item.tim ? `Tim ${item.tim}` : 'Belum ada tim',
        initials: inisialNama(item.nama),
        poin: Number(item.poin) || 0,
        isCurrent,
        color: PODIUM_COLORS[index % PODIUM_COLORS.length],
      }
    })
  }, [category, data, student])

  const podiumEntries = useMemo(() => {
    const top = normalizedEntries.slice(0, 3)
    const slots = []
    if (top[1]) slots.push({ entry: top[1], rank: 2 })
    if (top[0]) slots.push({ entry: top[0], rank: 1 })
    if (top[2]) slots.push({ entry: top[2], rank: 3 })
    return slots
  }, [normalizedEntries])

  const restEntries = normalizedEntries.slice(3)
  const myEntry = normalizedEntries.find((entry) => entry.isCurrent) || null
  const firstPlacePoints = normalizedEntries[0]?.poin ?? 0
  const pointsToFirst = myEntry ? Math.max(firstPlacePoints - myEntry.poin, 0) : 0

  return (
    <main className="leaderboard-page" hidden={hidden} aria-labelledby="leaderboard-title">
      <div className="leaderboard-content">
        <header className="leaderboard-header">
          <h1 id="leaderboard-title">Peringkat</h1>
          <span>{student?.kelas || 'Kelas belum terhubung'}</span>
        </header>

        {!isOnline && (
          <StatusNotice
            variant="error"
            title="Tidak ada koneksi internet"
            message="Koneksi sedang terputus. Nyalakan Wi-Fi atau data seluler untuk memuat peringkat terbaru."
          />
        )}

        {!token ? (
          <StudentLoginCard
            title="Hubungkan akun siswa"
            description="Masuk dengan kode kelas dan NIS untuk melihat peringkat siswa dan tim di kelasmu."
            onLogin={onLogin}
          />
        ) : (
          <>
            <div className="leaderboard-category" role="group" aria-label="Pilih jenis peringkat">
              {[
                { id: 'siswa', label: 'Siswa' },
                { id: 'tim', label: 'Tim' },
              ].map((option) => (
                <button
                  className={category === option.id ? 'is-selected' : ''}
                  key={option.id}
                  type="button"
                  aria-pressed={category === option.id}
                  onClick={() => setCategory(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="leaderboard-period leaderboard-period--three" role="group" aria-label="Pilih periode peringkat">
              {PERIOD_OPTIONS.map((option) => (
                <button
                  className={period === option.id ? 'is-selected' : ''}
                  key={option.id}
                  type="button"
                  aria-pressed={period === option.id}
                  onClick={() => setPeriod(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {error && (
              <StatusNotice
                variant="error"
                title="Gagal memuat peringkat"
                message={error}
                actionLabel="Coba lagi"
                onAction={loadRanking}
              />
            )}

            {isLoading ? (
              <StatusNotice variant="info" message="Memuat peringkat..." />
            ) : !error && normalizedEntries.length === 0 ? (
              <StatusNotice
                variant="info"
                title="Belum ada data peringkat"
                message="Belum ada poin yang tercatat pada periode ini."
              />
            ) : !error && (
              <>
                {podiumEntries.length > 0 && (
                  <section className="leaderboard-podium" aria-label="Peringkat teratas">
                    {podiumEntries.map(({ entry, rank }) => (
                      <PodiumItem entry={entry} key={entry.key} rank={rank} />
                    ))}
                  </section>
                )}

                {restEntries.length > 0 && (
                  <ol className="leaderboard-list" start={4} aria-label="Peringkat berikutnya">
                    {restEntries.map((entry) => (
                      <li
                        className={`leaderboard-row${entry.isCurrent ? ' is-current-user' : ''}`}
                        key={entry.key}
                        aria-current={entry.isCurrent ? 'true' : undefined}
                      >
                        <span className="row-rank">{entry.peringkat}</span>
                        <span className="row-avatar" aria-hidden="true">{entry.initials}</span>
                        <span className="row-meta">
                          <strong className="row-name">
                            {entry.displayName}
                            {entry.isCurrent && (
                              <span className="row-you-badge">
                                {category === 'tim' ? 'Tim kamu' : 'Kamu'}
                              </span>
                            )}
                          </strong>
                          <small className="row-subtitle">{entry.subtitle}</small>
                        </span>
                        <strong className="row-points">{formatPoints(entry.poin)} poin</strong>
                      </li>
                    ))}
                  </ol>
                )}

                {myEntry && (
                  <aside className="leaderboard-summary" aria-live="polite">
                    <strong>#{myEntry.peringkat}</strong>
                    <span>
                      {category === 'siswa' ? `${myEntry.displayName} (Kamu)` : `${myEntry.displayName} (Tim kamu)`}
                      {pointsToFirst > 0
                        ? ` · ${formatPoints(pointsToFirst)} poin lagi ke #1`
                        : ' · Sedang di peringkat #1!'}
                    </span>
                    <strong className="summary-points">{formatPoints(myEntry.poin)} poin</strong>
                  </aside>
                )}
              </>
            )}
          </>
        )}
      </div>

      <nav className="bottom-navigation" aria-label="Navigasi utama">
        <a className="nav-item" href="#beranda" onClick={(event) => { event.preventDefault(); onNavigate('home') }}>
          <Icon name="home" size={21} />
          <span>Beranda</span>
        </a>
        <a className="nav-item" href="#latihan" onClick={(event) => { event.preventDefault(); onNavigate('lessons') }}>
          <Icon name="book" size={21} />
          <span>Latihan</span>
        </a>
        <a className="nav-item is-active" href="#peringkat" aria-current="page">
          <Icon name="trophy" size={21} />
          <span>Peringkat</span>
        </a>
        <a className="nav-item" href="#profil" onClick={(event) => { event.preventDefault(); onNavigate('profile') }}>
          <Icon name="user" size={21} />
          <span>Profil</span>
        </a>
      </nav>
    </main>
  )
}
