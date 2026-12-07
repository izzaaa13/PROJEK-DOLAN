import { useEffect, useState } from 'react'
import './App.css'
<<<<<<< HEAD

function Icon({ name, size = 20 }) {
  const sharedProps = {
    'aria-hidden': true,
    fill: 'none',
    height: size,
    stroke: 'currentColor',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    strokeWidth: 1.8,
    viewBox: '0 0 24 24',
    width: size,
  }

  const icons = {
    arrow: (
      <>
        <path d="M5 12h13" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </>
    ),
    bell: (
      <>
        <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    book: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" />
        <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20" />
        <path d="M8 7h8M8 10h6" />
      </>
    ),
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
      </>
    ),
    qr: (
      <>
        <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" />
        <path d="M14 14h2v2h-2zM18 14h2M14 18v2h2M18 18h2v2" />
      </>
    ),
    trophy: (
      <>
        <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" />
        <path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
  }

  return <svg {...sharedProps}>{icons[name]}</svg>
}

function DolanMark() {
  return (
    <div className="dolan-mark" aria-hidden="true">
      <span className="mark-tile mark-tile--orange" />
      <span className="mark-tile mark-tile--blue">
        <svg viewBox="0 0 24 24" role="presentation">
          <path d="m12 2.8 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 2.8Z" />
        </svg>
      </span>
      <span className="mark-tile mark-tile--mint" />
      <span className="mark-tile mark-tile--lavender" />
    </div>
  )
}

function SplashScreen({ progress }) {
  return (
    <main className="welcome-screen">
      <div className="shape shape--top" aria-hidden="true" />
      <div className="shape shape--top-small" aria-hidden="true" />
      <div className="shape shape--bottom" aria-hidden="true" />
      <div className="shape shape--bottom-small" aria-hidden="true" />

      <section className="welcome-content" aria-labelledby="brand-name">
        <div className="brand">
          <DolanMark />
          <h1 id="brand-name">DOLAN</h1>
          <p className="tagline">
            Digital Olah Logika
            <br />
            Ajar Nusantara
          </p>
          <span className="brand-pill">Main sambil mikir</span>
        </div>

        <div className="welcome-footer">
          <div
            className="loading-track"
            role="progressbar"
            aria-label="Memuat aplikasi"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={Math.round(progress)}
          >
            <span style={{ width: `${progress}%` }} />
          </div>

          <div className="university-mark" aria-label="Logo Universitas Nurul Huda">
            <span>LOGO</span>
            <strong>UNUHA</strong>
          </div>
          <p className="developed-by">Dikembangkan oleh</p>
          <p className="university-name">
            Pendidikan Teknologi Informasi
            <br />
            Universitas Nurul Huda
          </p>
        </div>
      </section>
    </main>
  )
}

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

function LessonCard({ badge, title, detail, color }) {
  return (
    <article className="lesson-card">
      <span className={`lesson-badge ${color}`}>{badge}</span>
      <div className="lesson-copy">
        <h3>{title}</h3>
        <p>{detail}</p>
      </div>
      <button className="play-button" type="button">
        Main
      </button>
    </article>
  )
}

function Dashboard({ onJoin }) {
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
            <a href="#latihan">Semua</a>
          </div>
          <div className="lesson-list">
            <LessonCard
              badge="Bab 3"
              title="Barisan dan deret"
              detail="Matematika · 10 soal · lanjutkan 6/10"
              color="lesson-badge--orange"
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
        <a className="nav-item" href="#latihan">
          <Icon name="book" size={21} />
          <span>Latihan</span>
        </a>
        <a className="nav-item" href="#peringkat">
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

function ArenaEntryScreen({ onBack, onEnter }) {
  const [nickname, setNickname] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    onEnter(nickname.trim() || 'Rara')
  }

  return (
    <main className="join-screen">
      <div className="join-layout">
        <header className="join-header">
          <button className="back-button" type="button" onClick={onBack} aria-label="Kembali ke beranda">
            <Icon name="back" size={21} />
          </button>
        </header>

        <section className="join-content" aria-labelledby="arena-title">
          <div className="arena-mark" aria-hidden="true">
            A
          </div>
          <h1 id="arena-title">ASALink Arena</h1>
          <p className="arena-description">
            Bersiap untuk mulai kuis bersama kelasmu.
          </p>

          <form className="arena-start-form" onSubmit={handleSubmit}>
            <div className="room-code-group">
              <span className="field-label">Kode room</span>
              <div className="room-code-display" aria-label="Kode room 482 913">
                482 913
              </div>
            </div>

            <label className="field-label nickname-label" htmlFor="nickname">
              Nama panggilan (opsional)
            </label>
            <input
              className="nickname-input"
              id="nickname"
              type="text"
              autoComplete="nickname"
              maxLength={24}
              placeholder="Contoh: Rara"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
            />

            <button className="enter-arena-button" type="submit">
              Masuk arena
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}
=======
import Dashboard from './components/Dashboard'
import MasukArena from './components/MasukArena'
import SplashScreen from './components/SplashScreen'
>>>>>>> 1aca207378c21af1a9a1354cdb99c4c99d1dd87a

function QuizScreen({ nickname, onCorrect }) {
  const [seconds, setSeconds] = useState(12)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const answers = [
    { letter: 'A', value: '100' },
    { letter: 'B', value: '110' },
    { letter: 'C', value: '120' },
    { letter: 'D', value: '90' },
  ]

  useEffect(() => {
    if (selectedAnswer) {
      return undefined
    }

    const timer = window.setInterval(() => {
      setSeconds((remaining) => {
        if (remaining <= 1) {
          window.clearInterval(timer)
          return 0
        }

        return remaining - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [selectedAnswer])

  const feedback = selectedAnswer
    ? selectedAnswer === 'B'
      ? 'Benar! Jawabanmu tepat.'
      : 'Belum tepat. Jawaban yang benar: B · 110.'
    : seconds === 0
      ? 'Waktu habis. Jawaban yang benar: B · 110.'
      : 'Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.'

  return (
    <main className="quiz-screen">
      <section className="quiz-content" aria-labelledby="question-title">
        <header className="quiz-header">
          <span>Soal 3 / 10</span>
          <span>{nickname} · 820 poin</span>
        </header>

        <div
          className="quiz-progress"
          role="progressbar"
          aria-label="Progres kuis"
          aria-valuemin="0"
          aria-valuemax="10"
          aria-valuenow="3"
        >
          <span />
        </div>

        <section className="question-card">
          <h1 id="question-title">
            Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?
          </h1>
          <p>
            Lihat juga di smartboard · sisa <strong>{seconds}</strong> detik
          </p>
        </section>

        <div className="quiz-answers" aria-label="Pilihan jawaban">
          {answers.map((answer) => (
            <button
              className={`quiz-answer quiz-answer--${answer.letter.toLowerCase()}${
                selectedAnswer === answer.letter ? ' is-selected' : ''
              }`}
              type="button"
              key={answer.letter}
              aria-pressed={selectedAnswer === answer.letter}
              disabled={Boolean(selectedAnswer) || seconds === 0}
              onClick={() => {
                setSelectedAnswer(answer.letter)
                if (answer.letter === 'B') {
                  onCorrect(Math.max(1, 12 - seconds))
                }
              }}
            >
              <span className="answer-letter">{answer.letter}</span>
              <span className="answer-value">{answer.value}</span>
            </button>
          ))}
        </div>

        <p
          className={`quiz-instruction${
            selectedAnswer === 'B' ? ' is-correct' : ''
          }${selectedAnswer && selectedAnswer !== 'B' ? ' is-incorrect' : ''}`}
          role="status"
        >
          {feedback}
        </p>
      </section>
    </main>
  )
}

function QuizResultScreen({ answerTime, onBackToQuestion }) {
  return (
    <main className="quiz-result-screen">
      <section className="quiz-result-content" aria-labelledby="result-title">
        <p className="result-question-count">Soal 3 / 10</p>

        <section className="correct-result">
          <svg
            className="result-check"
            aria-hidden="true"
            fill="none"
            viewBox="0 0 32 32"
          >
            <path
              d="m5 16 7 7L27 8"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
            />
          </svg>
          <h1 id="result-title">Benar!</h1>
          <p>+120 poin · menjawab dalam {answerTime} detik</p>
        </section>

        <div className="result-stats">
          <section className="result-stat-card">
            <span>Peringkat</span>
            <strong>#2</strong>
          </section>
          <section className="result-stat-card">
            <span>Total poin</span>
            <strong className="result-total-points">940</strong>
          </section>
        </div>

        <section className="explanation-card">
          <h2>Pembahasan</h2>
          <p>S₁₀ = 10/2 × (2 × 2 + 9 × 2) = 5 × 22 = 110</p>
        </section>

        <footer className="result-footer">
          <p>Soal berikutnya muncul saat guru melanjutkan di smartboard.</p>
          <button type="button" onClick={onBackToQuestion}>
            Kembali ke soal (simulasi)
          </button>
        </footer>
      </section>
    </main>
  )
}

function App() {
  const [progress, setProgress] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const [currentScreen, setCurrentScreen] = useState('home')
  const [playerName, setPlayerName] = useState('Rara')
  const [answerTime, setAnswerTime] = useState(6)

  useEffect(() => {
    const duration = 2800
    const startedAt = Date.now()
    const timer = window.setInterval(() => {
      const nextProgress = Math.min(((Date.now() - startedAt) / duration) * 100, 100)
      setProgress(nextProgress)

      if (nextProgress === 100) {
        window.clearInterval(timer)
        setIsReady(true)
      }
    }, 32)

    return () => window.clearInterval(timer)
  }, [])

  if (!isReady) {
    return <SplashScreen progress={progress} />
  }

  if (currentScreen === 'join') {
<<<<<<< HEAD
    return (
      <ArenaEntryScreen
        onBack={() => setCurrentScreen('home')}
        onEnter={(nickname) => {
          setPlayerName(nickname)
          setCurrentScreen('quiz')
        }}
      />
    )
  }

  if (currentScreen === 'quiz') {
    return (
      <QuizScreen
        nickname={playerName}
        onCorrect={(timeTaken) => {
          setAnswerTime(timeTaken)
          setCurrentScreen('result')
        }}
      />
    )
  }

  if (currentScreen === 'result') {
    return (
      <QuizResultScreen
        answerTime={answerTime}
        onBackToQuestion={() => setCurrentScreen('quiz')}
      />
    )
=======
    return <MasukArena onBack={() => setCurrentScreen('home')} />
>>>>>>> 1aca207378c21af1a9a1354cdb99c4c99d1dd87a
  }

  return <Dashboard onJoin={() => setCurrentScreen('join')} />
}

export default App
