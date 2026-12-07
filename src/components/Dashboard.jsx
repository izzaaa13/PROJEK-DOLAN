import Icon from './Icons'

function StatCard({ title, value, note, progress, color }) {
  return (
    <article className="stat-card">
      <h3>{title}</h3>
      <strong className="stat-value">{value}</strong>
      <div className="stat-track" aria-hidden="true">
        <span style={{ width: `${progress}%`, backgroundColor: color }} />
      </div>
      <p className="stat-note" style={{ color }}>
        {note}
      </p>
    </article>
  )
}

function LessonCard({ badge, title, detail, color, buttonLabel = 'Main', onClick }) {
  return (
    <article className="lesson-card">
      <span className={`lesson-badge ${color}`}>{badge}</span>
      <div className="lesson-copy">
        <h3>{title}</h3>
        <p>{detail}</p>
      </div>
      <button className="play-button" type="button" onClick={onClick}>
        {buttonLabel}
      </button>
    </article>
  )
}

export default function Dashboard({ onJoin, onNavigate, onViewResult }) {
  return (
    <main className="dashboard" id="beranda">
      <div className="dashboard-content">
        <header className="student-header" id="profil">
          <div className="student-avatar" aria-hidden="true">
            RA
          </div>
          <div className="student-greeting">
            <p className="student-class">XI IPA 2 · SMA [Nama]</p>
            <h1>Hai, Rara</h1>
          </div>
          <div className="notification-icon" role="img" aria-label="Notifikasi baru">
            <Icon name="bell" size={21} />
            <span />
          </div>
        </header>

        <section className="class-challenge" aria-labelledby="challenge-title">
          <p className="live-status">
            <span />
            Sedang berlangsung di kelasmu
          </p>
          <h2 id="challenge-title">
            Speed Clash
            <br />
            Matematika · Bab 3
          </h2>
          <p className="challenge-detail">[Nama Guru] · 18 siswa sudah bergabung</p>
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
            <strong>Punya kode room?</strong>
            <span>Ketik kode atau pindai QR di smartboard</span>
          </span>
          <Icon name="arrow" size={19} />
        </button>

        <section className="stats-grid" id="peringkat" aria-label="Statistik belajar">
          <StatCard
            title="Poin minggu ini"
            value="940"
            note="+20%"
            progress={78}
            color="#ff9c54"
          />
          <StatCard
            title="Peringkat kelas"
            value="#2"
            note="dari 32"
            progress={84}
            color="#30c4b0"
          />
          <StatCard
            title="Akurasi"
            value="78%"
            note="4 hari beruntun"
            progress={78}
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
            <LessonCard
              badge="Bab 3"
              title="Barisan dan deret"
              detail="Matematika · 10 soal · lanjutkan 6/10"
              color="lesson-badge--orange"
              buttonLabel="Lihat hasil"
              onClick={onViewResult}
            />
            <LessonCard
              badge="Bab 2"
              title="Sistem gerak manusia"
              detail="Biologi · 12 soal · baru"
              color="lesson-badge--mint"
            />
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
        <a className="nav-item" href="#profil">
          <Icon name="user" size={21} />
          <span>Profil</span>
        </a>
      </nav>
    </main>
  )
}