import { useEffect, useState } from 'react'
import './App.css'
import Dashboard from './components/Dashboard'
import MasukArena from './components/MasukArena'
import SplashScreen from './components/SplashScreen'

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
    return (
      <MasukArena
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
  }

  return <Dashboard onJoin={() => setCurrentScreen('join')} />
}

export default App
