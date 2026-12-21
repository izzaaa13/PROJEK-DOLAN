import { useEffect, useState } from 'react'
import Icon from './Icons'
import { ambilBeranda } from '../services/studentApi'

const menuProfil = [
  { id: 'history', label: 'Riwayat Latihan', icon: 'history', color: 'blue' },
  { id: 'achievements', label: 'Peringkat Saya', icon: 'trophy', color: 'orange' },
  { id: 'settings', label: 'Pengaturan Akun & Kelas', icon: 'settings', color: 'purple' },
  { id: 'help', label: 'Bantuan & Panduan', icon: 'help', color: 'mint' },
  { id: 'switchAccount', label: 'Ganti / Masuk Akun', icon: 'user', color: 'coral' },
]

function IlustrasiHeader() {
  return (
    <svg className="profile-hero-art" viewBox="0 0 220 150" aria-hidden="true">
      <circle cx="156" cy="78" r="63" fill="#3972c1" opacity=".45" />
      <circle cx="202" cy="30" r="4" fill="#ffc94f" />
      <path d="m202 18 2.5 8.5L213 29l-8.5 2.5L202 40l-2.5-8.5L191 29l8.5-2.5z" fill="#ffc94f" />
      <path d="m38 52 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffc94f" opacity=".9" />
      <path d="M56 77c18-12 37-13 57-3v48c-20-10-39-9-57 3z" fill="#dbeaff" />
      <path d="M113 74c20-10 39-9 57 3v48c-18-12-37-13-57-3z" fill="#f3f8ff" />
      <path d="M113 74v48M68 90c12-5 24-5 36 0M68 101c12-5 24-5 36 0M124 90c12-5 24-5 36 0M124 101c12-5 24-5 36 0" fill="none" stroke="#9bb9e1" strokeLinecap="round" strokeWidth="2" />
      <path d="m76 32 50-21 54 22-53 24z" fill="#263d5e" />
      <path d="m76 32 51 25 1 11-52-26z" fill="#385a82" />
      <path d="m127 57 53-24v12l-52 23z" fill="#29466c" />
      <path d="M129 53v40" stroke="#f2ad33" strokeWidth="3" />
      <circle cx="129" cy="94" r="4" fill="#f2ad33" />
      <path d="M125 94h8l-1 22c-2 5-5 5-7 0z" fill="#f2ad33" />
    </svg>
  )
}

function AvatarSiswa({ nama, onEdit }) {
  return (
    <div className="profile-avatar-wrap">
      <svg className="profile-avatar-art" viewBox="0 0 112 112" role="img" aria-label={`Foto profil ${nama}`}>
        <circle cx="56" cy="56" r="54" fill="#dceaff" />
        <path d="M17 101c4-20 18-31 39-31s35 11 39 31" fill="#f7fbff" />
        <path d="M38 71h36l9 31H29z" fill="#fff" />
        <path d="m49 73 7 11 7-11-3 29h-8z" fill="#243f65" />
        <path d="M46 69h20v10c-6 7-14 7-20 0z" fill="#efb99a" />
        <ellipse cx="56" cy="47" rx="22" ry="27" fill="#f2c5a5" />
        <path d="M34 47c-3-19 6-31 23-32 17-1 28 11 24 31l-6-9c-10 0-19-4-25-10-2 8-7 13-16 16z" fill="#243953" />
        <path d="M40 43c4-3 8-3 12 0M61 43c4-3 8-3 12 0" fill="none" stroke="#283c54" strokeLinecap="round" strokeWidth="2" />
        <circle cx="48" cy="48" r="2" fill="#26384d" />
        <circle cx="67" cy="48" r="2" fill="#26384d" />
        <path d="M52 59c3 2 6 2 9 0" fill="none" stroke="#b86963" strokeLinecap="round" strokeWidth="2" />
      </svg>
      <button
        className="profile-edit-button"
        type="button"
        aria-label="Pengaturan profil"
        onClick={onEdit}
      >
        <Icon name="edit" size={16} />
      </button>
    </div>
  )
}

function MenuProfil({ onPilih }) {
  return (
    <div className="profile-menu-card">
      {menuProfil.map((item) => (
        <button
          className="profile-menu-row"
          type="button"
          key={item.id}
          onClick={() => onPilih(item.id)}
        >
          <span className={`profile-menu-icon is-${item.color}`}>
            <Icon name={item.icon} size={21} />
          </span>
          <strong>{item.label}</strong>
          <span className="profile-menu-chevron">
            <Icon name="chevron" size={20} />
          </span>
        </button>
      ))}
    </div>
  )
}

function FormGantiAkun({ student, onSwitchAccount }) {
  const [kodeKelas, setKodeKelas] = useState('')
  const [nis, setNis] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!kodeKelas.trim() || !nis.trim()) {
      setError('Masukkan kode kelas dan NIS yang terdaftar dari guru.')
      return
    }

    setIsSubmitting(true)
    try {
      await onSwitchAccount({ kodeKelas: kodeKelas.trim(), nis: nis.trim() })
    } catch (submitError) {
      setError(submitError.message || 'Tidak dapat mengganti akun. Silakan coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="profile-switch-card">
      <p className="profile-current-account">
        Akun saat ini: <strong>{student?.nama || 'Belum masuk'}</strong>
      </p>
      <p className="profile-switch-description">
        Masukkan NIS dan kode kelas yang terdaftar di dashboard guru untuk membuka akun siswa.
      </p>
      <form className="profile-switch-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="switch-class-code">Kode kelas</label>
        <input
          id="switch-class-code"
          type="text"
          autoComplete="off"
          maxLength={10}
          placeholder="Contoh: KLS-7Q2"
          value={kodeKelas}
          onChange={(event) => setKodeKelas(event.target.value.toUpperCase())}
          disabled={isSubmitting}
          required
        />
        <label htmlFor="switch-student-number">NIS</label>
        <input
          id="switch-student-number"
          type="text"
          inputMode="numeric"
          autoComplete="username"
          maxLength={20}
          placeholder="Nomor induk siswa"
          value={nis}
          onChange={(event) => setNis(event.target.value)}
          disabled={isSubmitting}
          required
        />
        {error && <p className="profile-switch-error" role="alert">{error}</p>}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Memeriksa akun...' : student ? 'Ganti Akun' : 'Masuk Akun'}
        </button>
      </form>
    </div>
  )
}

function SubhalamanProfil({ menu, student, history, onKembali, onNavigate, onSwitchAccount }) {
  const judul = {
    history: 'Riwayat Latihan',
    settings: 'Pengaturan Akun & Kelas',
    help: 'Bantuan & Panduan',
    switchAccount: student ? 'Ganti Akun' : 'Masuk Akun',
  }[menu]

  return (
    <section className="profile-subpage">
      <button className="profile-back-button" type="button" onClick={onKembali}>
        <Icon name="back" size={18} />
        Kembali ke Profil
      </button>
      <h2>{judul}</h2>

      {menu === 'history' && (
        <div className="profile-history-list">
          {history.length > 0 ? (
            history.map((item) => (
              <button
                className="profile-history-row"
                type="button"
                key={item.percobaanId}
                onClick={() => onNavigate('lessons')}
              >
                <span className="profile-menu-icon is-blue"><Icon name="history" size={20} /></span>
                <span>
                  <strong>{item.kuisJudul}</strong>
                  <small>
                    {item.selesaiAt
                      ? `Selesai · ${item.skor ?? 0} poin`
                      : 'Belum selesai'}
                  </small>
                </span>
                <span className={`profile-history-status${item.selesaiAt ? '' : ' is-sedang'}`}>
                  {item.selesaiAt ? 'Selesai' : 'Berlangsung'}
                </span>
              </button>
            ))
          ) : (
            <p className="empty-practice">
              {student
                ? 'Belum ada riwayat latihan yang tersimpan.'
                : 'Masuk akun terlebih dahulu untuk melihat riwayat latihan.'}
            </p>
          )}
        </div>
      )}

      {menu === 'settings' && (
        <div className="profile-info-card">
          <dl className="profile-details">
            <div><dt>Nama siswa</dt><dd>{student?.nama || 'Belum masuk'}</dd></div>
            <div><dt>Kelas</dt><dd>{student?.kelas || 'Belum terhubung'}</dd></div>
            <div><dt>Tim</dt><dd>{student?.tim || 'Belum terhubung'}</dd></div>
            {student && <div><dt>ID siswa</dt><dd>{student.id}</dd></div>}
          </dl>
          <p className="profile-helper">
            Perubahan nama dan kelas dikelola oleh dosen. Untuk menggunakan akun lain, pilih “Ganti / Masuk Akun”.
          </p>
        </div>
      )}

      {menu === 'help' && (
        <div className="profile-help-card">
          <article>
            <h3>Bagaimana cara bergabung ke sesi?</h3>
            <p>Tekan “Gabung sekarang”, lalu masukkan kode kelas, NIS, dan kode room yang ditampilkan dosen.</p>
          </article>
          <article>
            <h3>Bagaimana cara memulai latihan?</h3>
            <p>Buka menu Latihan, pilih mata pelajaran, lalu pilih latihan yang ingin dikerjakan.</p>
          </article>
          <button type="button" onClick={() => onNavigate('join')}>Gabung sesi kelas</button>
        </div>
      )}

      {menu === 'switchAccount' && (
        <FormGantiAkun student={student} onSwitchAccount={onSwitchAccount} />
      )}
    </section>
  )
}

export default function Profil({
  student,
  token,
  activeMenu = '',
  onMenuChange,
  onNavigate,
  onAuthExpired,
  onSwitchAccount,
}) {
  const [beranda, setBeranda] = useState(null)
  const [localMenu, setLocalMenu] = useState('')
  const menuAktif = onMenuChange ? activeMenu : localMenu
  const setMenuAktif = onMenuChange || setLocalMenu

  useEffect(() => {
    if (!token) {
      setBeranda(null)
      return
    }
    let cancelled = false
    ambilBeranda(token)
      .then((data) => {
        if (!cancelled) setBeranda(data)
      })
      .catch((err) => {
        if (!cancelled && err?.status === 401) {
          onAuthExpired?.(err.message)
        }
      })
    return () => {
      cancelled = true
    }
  }, [onAuthExpired, token])

  const nama = student?.nama || 'Siswa DOLAN'
  const kelas = student?.kelas || 'Belum terhubung'
  const stats = beranda?.statistik
  const history = Array.isArray(beranda?.latihanTerakhir) ? beranda.latihanTerakhir : []

  function pilihMenu(menu) {
    if (menu === 'achievements') {
      onNavigate('ranking')
    } else {
      setMenuAktif(menu)
    }
  }

  return (
    <main className="profile-page" id="profil" aria-labelledby="profile-title">
      <header className="profile-hero">
        <div className="profile-hero-copy">
          <h1 id="profile-title">Profil</h1>
          <p>Kelola informasi dan<br />lihat aktivitas belajarmu di sini!</p>
        </div>
        <IlustrasiHeader />
      </header>

      <div className="profile-content">
        {menuAktif ? (
          <SubhalamanProfil
            menu={menuAktif}
            student={student}
            history={history}
            onKembali={() => setMenuAktif('')}
            onNavigate={onNavigate}
            onSwitchAccount={async (credentials) => {
              await onSwitchAccount(credentials)
              setMenuAktif('')
            }}
          />
        ) : (
          <>
            <section className="profile-identity" aria-label="Identitas siswa">
              <AvatarSiswa nama={nama} onEdit={() => setMenuAktif('settings')} />
              <div className="profile-identity-copy">
                <h2>{nama}</h2>
                <p>{student ? `Siswa · Kelas ${kelas}` : 'Belum masuk ke akun siswa'}</p>
                <div className="profile-badges">
                  <button type="button" onClick={() => onNavigate('ranking')}>
                    <Icon name="trophy" size={15} />
                    Lihat Peringkat
                  </button>
                  <button type="button" onClick={() => setMenuAktif(student ? 'history' : 'switchAccount')}>
                    <Icon name="star" size={15} />
                    {stats ? `${stats.poinSesi} Poin Sesi` : 'Masuk Akun'}
                  </button>
                </div>
              </div>
            </section>

            <section className="profile-activity" aria-labelledby="activity-title">
              <div className="profile-activity-heading">
                <h2 id="activity-title"><Icon name="chart" size={19} />Ringkasan Aktivitas</h2>
              </div>
              <div className="profile-stats">
                <div>
                  <span className="profile-stat-icon is-blue"><Icon name="check" size={17} /></span>
                  <strong>{stats ? stats.latihanSelesai : '-'}</strong>
                  <small>Latihan Selesai</small>
                </div>
                <div>
                  <span className="profile-stat-icon is-purple"><Icon name="clock" size={17} /></span>
                  <strong>{stats ? stats.sesiDiikuti : '-'}</strong>
                  <small>Sesi Diikuti</small>
                </div>
                <div>
                  <span className="profile-stat-icon is-mint"><Icon name="target" size={17} /></span>
                  <strong>{stats ? `${stats.akurasi}%` : '-'}</strong>
                  <small>Akurasi</small>
                </div>
              </div>
            </section>

            <MenuProfil onPilih={pilihMenu} />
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
        <a className="nav-item is-active" href="#profil" aria-current="page">
          <Icon name="user" size={21} />
          <span>Profil</span>
        </a>
      </nav>
    </main>
  )
}
