import { useState } from 'react'
import './HasilLatihan.css'

const levels = [
  { label: 'C1-C2', score: 100, color: 'mint' },
  { label: 'C3', score: 75, color: 'blue' },
  { label: 'C4', score: 50, color: 'orange' },
]

const questions = [
  { number: 3, prompt: 'Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?', options: ['100', '110', '120', '90'], answer: '110' },
  { number: 5, prompt: 'Suku ke-8 barisan 3, 7, 11, ... adalah?', options: ['27', '31', '35', '39'], answer: '31' },
]

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

function BulbIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M9 18h6m-5 3h4m-2-20a7 7 0 0 0-4 12.75c.6.4 1 1.15 1 1.75h6c0-.6.4-1.35 1-1.75A7 7 0 0 0 12 1Z" />
    </svg>
  )
}

function HasilLatihan({ onClose, onContinue, onRanking }) {
  const [showExplanations, setShowExplanations] = useState(false)
  const [isRetrying, setIsRetrying] = useState(false)
  const [activeQuestion, setActiveQuestion] = useState(3)
  const [retryAnswers, setRetryAnswers] = useState({})

  if (isRetrying) {
    const question = questions.find((item) => item.number === activeQuestion)
    const answeredCount = questions.filter(
      (item) => retryAnswers[item.number] === item.answer,
    ).length
    const selectedAnswer = retryAnswers[question.number]

    return (
      <main className="practice-result retry-screen">
        <div className="practice-result-content">
          <header className="result-header">
            <h1>Ulangi soal yang salah</h1>
            <button className="result-close" type="button" onClick={onClose} aria-label="Tutup hasil latihan">
              <CloseIcon />
            </button>
          </header>

          <p className="retry-progress">Jawab kembali 2 soal sebelum melanjutkan.</p>
          <nav className="retry-question-nav" aria-label="Pilih soal yang diulang">
            {questions.map((item) => (
              <button
                className={`retry-question-tab${activeQuestion === item.number ? ' is-active' : ''}${
                  retryAnswers[item.number] === item.answer ? ' is-answered' : ''
                }`}
                type="button"
                key={item.number}
                onClick={() => setActiveQuestion(item.number)}
                aria-pressed={activeQuestion === item.number}
              >
                Soal {item.number}
                {retryAnswers[item.number] === item.answer ? ' · Selesai' : ''}
              </button>
            ))}
          </nav>

          <section className="retry-question-card" aria-labelledby="retry-question-title">
            <span>Soal {question.number}</span>
            <h2 id="retry-question-title">{question.prompt}</h2>
            <div className="retry-options">
              {question.options.map((option) => (
                <button
                  className={`retry-option${selectedAnswer === option ? ' is-selected' : ''}`}
                  type="button"
                  key={option}
                  aria-pressed={selectedAnswer === option}
                  onClick={() =>
                    setRetryAnswers((answers) => ({ ...answers, [question.number]: option }))
                  }
                >
                  {option}
                </button>
              ))}
            </div>
            {selectedAnswer && (
              <p className={`retry-feedback${selectedAnswer === question.answer ? ' is-correct' : ' is-incorrect'}`} role="status">
                {selectedAnswer === question.answer
                  ? 'Benar! Jawabanmu sudah diperbaiki.'
                  : `Belum tepat. Jawaban yang benar: ${question.answer}.`}
              </p>
            )}
          </section>

          {answeredCount === questions.length ? (
            <button className="result-primary-button" type="button" onClick={onContinue}>
              Lanjutkan latihan
            </button>
          ) : (
            <p className="retry-reminder">Selesaikan kedua soal untuk melanjutkan ({answeredCount}/2).</p>
          )}
        </div>
      </main>
    )
  }

  return (
    <main className="practice-result">
      <div className="practice-result-content">
        <header className="result-header">
          <h1>Hasil latihan</h1>
          <button className="result-close" type="button" onClick={onClose} aria-label="Tutup hasil latihan">
            <CloseIcon />
          </button>
        </header>

        <section className="result-score-card" aria-labelledby="result-score-title">
          <div className="score-ring" aria-label="Nilai 80">
            <strong>80</strong>
          </div>
          <div className="score-copy">
            <h2 id="result-score-title">Bagus, Rara!</h2>
            <p>Barisan dan deret · 8 dari 10 benar</p>
            <p>6 mnt 20 dtk · +160 poin</p>
          </div>
        </section>

        <section className="level-result-card" aria-labelledby="level-result-title">
          <h2 id="level-result-title">Per level berpikir</h2>
          <div className="level-result-list">
            {levels.map((level) => (
              <div className="level-result-row" key={level.label}>
                <span>{level.label}</span>
                <div
                  className="level-progress"
                  role="progressbar"
                  aria-label={`Hasil level ${level.label}`}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={level.score}
                >
                  <span className={`level-progress-fill is-${level.color}`} style={{ width: `${level.score}%` }} />
                </div>
                <strong>{level.score}%</strong>
              </div>
            ))}
          </div>
        </section>

        <aside className="result-tip">
          <BulbIcon />
          <p>
            Kamu yakin di 2 soal yang ternyata salah. Coba bahas ulang soal nomor 3 dan 5 sebelum lanjut.
          </p>
        </aside>

        <section className="answer-result" aria-labelledby="answer-result-title">
          <h2 id="answer-result-title">Jawabanmu</h2>
          <ol className="answer-result-list">
            {Array.from({ length: 10 }, (_, index) => {
              const number = index + 1
              const isCorrect = number !== 3 && number !== 5
              return (
                <li key={number}>
                  <span
                    className={`answer-result-item${isCorrect ? ' is-correct' : ' is-incorrect'}`}
                    aria-label={`Soal ${number}: ${isCorrect ? 'benar' : 'salah'}`}
                  >
                    {number}
                  </span>
                </li>
              )
            })}
          </ol>
        </section>

        {showExplanations && (
          <section className="result-explanations" aria-labelledby="explanation-title">
            <h2 id="explanation-title">Pembahasan soal yang salah</h2>
            <p><strong>3.</strong> S₁₀ = 10/2 × (2 + 20) = 110.</p>
            <p><strong>5.</strong> U₈ = 3 + (8 − 1) × 4 = 31.</p>
          </section>
        )}

        <div className="result-actions">
          <button
            className="result-primary-button"
            type="button"
            onClick={() => {
              setIsRetrying(true)
              setActiveQuestion(3)
            }}
          >
            Ulangi 2 soal yang salah
          </button>
          <div className="result-secondary-actions">
            <button
              className="result-secondary-button"
              type="button"
              aria-expanded={showExplanations}
              onClick={() => setShowExplanations((visible) => !visible)}
            >
              {showExplanations ? 'Tutup pembahasan' : 'Lihat pembahasan'}
            </button>
            <button className="result-secondary-button" type="button" onClick={onRanking}>
              Peringkat
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export default HasilLatihan
