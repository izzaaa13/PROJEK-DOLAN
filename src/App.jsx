import { useEffect, useState } from 'react'
import './App.css'
import Dashboard from './components/Dashboard'
import Latihan from './components/Latihan'
import MasukArena from './components/MasukArena'
import SplashScreen from './components/SplashScreen'
import HasilLatihan from './components/HasilLatihan'
import { latihanList } from './latihanData'

function QuizScreen({ nickname, onCorrect, lesson }) {
  const [seconds, setSeconds] = useState(12)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const answers = lesson.answers
  const questionNumber = lesson.status === 'Sedang' ? lesson.completedQuestions + 1 : 1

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
    ? selectedAnswer === lesson.correctAnswer
      ? 'Benar! Jawabanmu tepat.'
      : `Belum tepat. Jawaban yang benar: ${lesson.correctAnswer}.`
    : seconds === 0
    ? `Waktu habis. Jawaban yang benar: ${lesson.correctAnswer}.`
      : 'Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.'

  return (
    <main className="quiz-screen">
      <section className="quiz-content" aria-labelledby="question-title">
        <header className="quiz-header">
          <span>Soal {questionNumber} / {lesson.totalQuestions}</span>
          <span>{nickname} · 820 poin</span>
        </header>

        <div
          className="quiz-progress"
          role="progressbar"
          aria-label="Progres kuis"
          aria-valuemin="0"
          aria-valuemax={lesson.totalQuestions}
          aria-valuenow={questionNumber}
        >
          <span style={{ width: `${(questionNumber / lesson.totalQuestions) * 100}%` }} />
        </div>

        <section className="question-card">
          <h1 id="question-title">{lesson.question}</h1>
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
                if (answer.letter === lesson.correctAnswer) {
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
            selectedAnswer === lesson.correctAnswer ? ' is-correct' : ''
          }${selectedAnswer && selectedAnswer !== lesson.correctAnswer ? ' is-incorrect' : ''}`}
          role="status"
        >
          {feedback}
        </p>
      </section>
    </main>
  )
}

function App() {
  const [progress, setProgress] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const [currentScreen, setCurrentScreen] = useState('home')
  const [playerName, setPlayerName] = useState('Rara')
  const [activeLesson, setActiveLesson] = useState(latihanList[0])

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

  if (currentScreen === 'lessons') {
    return (
      <Latihan
        onNavigate={setCurrentScreen}
        onStart={(lesson) => {
          setActiveLesson(lesson)
          setCurrentScreen('quiz')
        }}
      />
    )
  }

  if (currentScreen === 'join') {
    return (
      <MasukArena
        onBack={() => setCurrentScreen('home')}
        onEnter={(nickname) => {
          setPlayerName(nickname)
          setActiveLesson(latihanList[0])
          setCurrentScreen('quiz')
        }}
      />
    )
  }

  if (currentScreen === 'quiz') {
    return (
      <QuizScreen
        nickname={playerName}
        lesson={activeLesson}
        onCorrect={() => {
          setCurrentScreen('result')
        }}
      />
    )
  }

  if (currentScreen === 'result') {
    return (
      <HasilLatihan
        onClose={() => setCurrentScreen('home')}
        onContinue={() => setCurrentScreen('home')}
        onRanking={() => {
          setCurrentScreen('home')
          window.setTimeout(() => {
            document.getElementById('peringkat')?.scrollIntoView({ behavior: 'smooth' })
          }, 0)
        }}
      />
    )
  }

  return (
    <Dashboard
      onJoin={() => setCurrentScreen('join')}
      onNavigate={setCurrentScreen}
      onViewResult={() => setCurrentScreen('result')}
    />
  )
}

export default App
