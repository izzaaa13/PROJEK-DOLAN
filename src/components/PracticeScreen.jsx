import { useState } from 'react'
import { CONFIDENCE_LEVELS, PRACTICE_MODULES } from '../data/practiceData'
import '../styles/practice.css'

function PracticeIcon({ name, size = 20 }) {
  const sharedProps = {
    'aria-hidden': true,
    fill: 'none',
    height: size,
    stroke: 'currentColor',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    strokeWidth: 2,
    viewBox: '0 0 24 24',
    width: size,
  }

  const paths = {
    chevronLeft: <path d="m15 18-6-6 6-6" />,
    check: <path d="m5 13 4 4L19 7" />,
    close: (
      <>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </>
    ),
    lightbulb: (
      <>
        <path d="M9 18h6" />
        <path d="M10 22h4" />
        <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
      </>
    ),
    arrowRight: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </>
    ),
    rotateCcw: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
      </>
    ),
    trophy: (
      <>
        <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" />
        <path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" />
      </>
    ),
  }

  return <svg {...sharedProps}>{paths[name]}</svg>
}

function QuestionVisual({ visual }) {
  if (!visual) {
    return null
  }

  if (visual.type === 'image' && visual.src) {
    return (
      <figure className="practice-visual">
        <img src={visual.src} alt={visual.alt || visual.caption || 'Ilustrasi soal'} />
        {visual.caption && <figcaption>{visual.caption}</figcaption>}
      </figure>
    )
  }

  if (visual.type === 'triangular-dots') {
    const patterns = [
      { label: 'Pola 1', rows: 1 },
      { label: 'Pola 2', rows: 2 },
      { label: 'Pola 3', rows: 3 },
      { label: 'Pola 4', rows: 4 },
    ]

    return (
      <figure className="practice-visual">
        <div className="practice-diagram practice-diagram--dots" aria-label={visual.caption}>
          {patterns.map((pattern) => (
            <div className="dot-pattern-item" key={pattern.label}>
              <div className="dot-triangle">
                {Array.from({ length: pattern.rows }).map((_, rowIndex) => (
                  <div className="dot-row" key={rowIndex}>
                    {Array.from({ length: rowIndex + 1 }).map((__, colIndex) => (
                      <span className="dot-node" key={colIndex} />
                    ))}
                  </div>
                ))}
              </div>
              <span className="dot-pattern-label">{pattern.label}</span>
            </div>
          ))}
        </div>
        {visual.caption && <figcaption>{visual.caption}</figcaption>}
      </figure>
    )
  }

  if (visual.type === 'stacked-blocks') {
    const levels = [4, 6, 8, 10, 12]
    return (
      <figure className="practice-visual">
        <div className="practice-diagram practice-diagram--blocks" aria-label={visual.caption}>
          {levels.map((count, idx) => (
            <div className="block-tier" key={count}>
              <div
                className="block-bar"
                style={{ width: `${(count / 12) * 100}%` }}
                aria-hidden="true"
              >
                <span>{count} balok</span>
              </div>
              <small>Tingkat {5 - idx}</small>
            </div>
          ))}
        </div>
        {visual.caption && <figcaption>{visual.caption}</figcaption>}
      </figure>
    )
  }

  if (visual.type === 'ball-socket-joint') {
    return (
      <figure className="practice-visual">
        <div className="practice-diagram practice-diagram--svg">
          <svg
            viewBox="0 0 240 120"
            role="img"
            aria-label={visual.caption || 'Ilustrasi sendi peluru'}
          >
            <path
              d="M36 22 C74 22, 86 42, 86 60 C86 78, 74 98, 36 98"
              fill="#edf2ff"
              stroke="#3163e8"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="96" cy="60" r="24" fill="#ffbc76" stroke="#c96f1d" strokeWidth="3" />
            <rect
              x="116"
              y="47"
              width="92"
              height="26"
              rx="13"
              fill="#ffdfb8"
              stroke="#c96f1d"
              strokeWidth="3"
            />
            <path
              d="M96 22 C118 22, 130 34, 134 44"
              fill="none"
              stroke="#30c4b0"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
            <path
              d="M96 98 C118 98, 130 86, 134 76"
              fill="none"
              stroke="#30c4b0"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
          </svg>
        </div>
        {visual.caption && <figcaption>{visual.caption}</figcaption>}
      </figure>
    )
  }

  return null
}

function getConfidenceLabel(confidenceId) {
  return CONFIDENCE_LEVELS.find((item) => item.id === confidenceId)?.label || ''
}

function PracticeResultView({ moduleData, answers, onRetry, onBack }) {
  const [filter, setFilter] = useState('all')

  const totalQuestions = moduleData.questions.length
  const evaluated = moduleData.questions.map((question, index) => {
    const record = answers[question.id]
    const isCorrect = Boolean(record?.checked && record.selected === question.correctOption)
    return {
      question,
      number: index + 1,
      record,
      isCorrect,
    }
  })

  const correctCount = evaluated.filter((item) => item.isCorrect).length
  const wrongCount = totalQuestions - correctCount
  const score = Math.round((correctCount / totalQuestions) * 100)

  const confidenceSummary = CONFIDENCE_LEVELS.map((level) => ({
    ...level,
    count: evaluated.filter((item) => item.record?.confidence === level.id).length,
  }))

  const filteredItems = evaluated.filter((item) => {
    if (filter === 'correct') return item.isCorrect
    if (filter === 'wrong') return !item.isCorrect
    return true
  })

  const scoreMessage =
    score >= 85
      ? 'Luar biasa! Pemahamanmu sangat mantap.'
      : score >= 70
        ? 'Bagus! Tinggal poles sedikit lagi.'
        : 'Terus berlatih! Pelajari pembahasan di bawah ini.'

  return (
    <main className="practice-screen">
      <div className="practice-shell practice-shell--result">
        <header className="practice-header">
          <button
            className="practice-back-btn"
            type="button"
            onClick={onBack}
            aria-label="Kembali ke beranda"
          >
            <PracticeIcon name="chevronLeft" size={20} />
          </button>
          <div className="practice-header-text">
            <h1>Hasil Latihan</h1>
            <p>
              {moduleData.title} · {totalQuestions} soal selesai
            </p>
          </div>
        </header>

        <section className="practice-score-hero" aria-labelledby="practice-score-title">
          <div className="practice-score-badge">
            <PracticeIcon name="trophy" size={24} />
          </div>
          <div className="practice-score-copy">
            <span className="practice-score-label">Skor Akhir</span>
            <h2 id="practice-score-title">{score}</h2>
            <p>{scoreMessage}</p>
          </div>
        </section>

        <section className="practice-result-stats" aria-label="Ringkasan hasil">
          <article className="practice-stat-box">
            <span>Skor</span>
            <strong>{score}%</strong>
          </article>
          <article className="practice-stat-box practice-stat-box--correct">
            <span>Benar</span>
            <strong>{correctCount}</strong>
          </article>
          <article className="practice-stat-box practice-stat-box--wrong">
            <span>Salah</span>
            <strong>{wrongCount}</strong>
          </article>
        </section>

        <section className="practice-confidence-summary" aria-label="Ringkasan tingkat keyakinan">
          <h3>Tingkat keyakinan jawaban</h3>
          <div className="confidence-summary-pills">
            {confidenceSummary.map((item) => (
              <span className="confidence-summary-pill" key={item.id}>
                {item.label}: <strong>{item.count}</strong>
              </span>
            ))}
          </div>
        </section>

        <section className="practice-review-section" aria-labelledby="review-heading">
          <div className="practice-review-header">
            <h2 id="review-heading">Pembahasan Setiap Soal</h2>
            <div className="practice-review-filters" role="tablist" aria-label="Filter pembahasan">
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                className={filter === 'all' ? 'is-active' : ''}
                onClick={() => setFilter('all')}
              >
                Semua ({totalQuestions})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'correct'}
                className={filter === 'correct' ? 'is-active' : ''}
                onClick={() => setFilter('correct')}
              >
                Benar ({correctCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'wrong'}
                className={filter === 'wrong' ? 'is-active' : ''}
                onClick={() => setFilter('wrong')}
              >
                Salah ({wrongCount})
              </button>
            </div>
          </div>

          <div className="practice-review-list">
            {filteredItems.map(({ question, number, record, isCorrect }) => {
              const userOption = question.options.find((opt) => opt.letter === record?.selected)
              const rightOption = question.options.find(
                (opt) => opt.letter === question.correctOption,
              )
              const confidenceText = getConfidenceLabel(record?.confidence)

              return (
                <article
                  className={`practice-review-card ${isCorrect ? 'is-correct' : 'is-wrong'}`}
                  key={question.id}
                >
                  <div className="review-card-top">
                    <span className="review-number">
                      Soal {number} · {question.level}
                    </span>
                    <div className="review-badges">
                      {confidenceText && (
                        <span className="review-confidence-badge">{confidenceText}</span>
                      )}
                      <span className={`review-status-badge ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
                        {isCorrect ? 'Benar' : 'Salah'}
                      </span>
                    </div>
                  </div>

                  <p className="review-question-text">{question.prompt}</p>

                  <div className="review-answers-compare">
                    <div>
                      <span>Jawabanmu:</span>{' '}
                      <strong className={isCorrect ? 'text-correct' : 'text-wrong'}>
                        {userOption ? `${userOption.letter}. ${userOption.value}` : 'Belum dijawab'}
                      </strong>
                    </div>
                    {!isCorrect && rightOption && (
                      <div>
                        <span>Jawaban benar:</span>{' '}
                        <strong className="text-correct">
                          {rightOption.letter}. {rightOption.value}
                        </strong>
                      </div>
                    )}
                  </div>

                  <div className="review-explanation">
                    <strong>Pembahasan:</strong> {question.explanation}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <footer className="practice-result-footer">
          <button className="practice-btn-secondary" type="button" onClick={onRetry}>
            <PracticeIcon name="rotateCcw" size={18} />
            <span>Ulangi latihan</span>
          </button>
          <button className="practice-btn-primary" type="button" onClick={onBack}>
            <span>Kembali ke beranda</span>
          </button>
        </footer>
      </div>
    </main>
  )
}

export default function PracticeScreen({
  moduleId = 'barisan-deret',
  savedSession,
  onSaveSession,
  onBack,
}) {
  const moduleData = PRACTICE_MODULES[moduleId] || PRACTICE_MODULES['barisan-deret']
  const totalQuestions = moduleData.questions.length

  const initialAnswers = savedSession?.answers || moduleData.initialAnswers
  const initialIndex =
    typeof savedSession?.currentIndex === 'number'
      ? savedSession.currentIndex
      : moduleData.defaultStartIndex || 0

  const [answers, setAnswers] = useState(() => ({ ...initialAnswers }))
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [draftSelected, setDraftSelected] = useState(
    () => initialAnswers[moduleData.questions[initialIndex].id]?.selected || '',
  )
  const [draftConfidence, setDraftConfidence] = useState(
    () => initialAnswers[moduleData.questions[initialIndex].id]?.confidence || '',
  )
  const [showHint, setShowHint] = useState(false)
  const [showResult, setShowResult] = useState(() => Boolean(savedSession?.showResult))

  const currentQuestion = moduleData.questions[currentIndex]
  const savedRecord = answers[currentQuestion.id]
  const isChecked = Boolean(savedRecord?.checked)
  const activeSelected = isChecked ? savedRecord.selected : draftSelected
  const activeConfidence = isChecked ? savedRecord.confidence : draftConfidence
  const isAnswerCorrect = isChecked && savedRecord.selected === currentQuestion.correctOption

  const firstUncheckedIndex = moduleData.questions.findIndex((q) => !answers[q.id]?.checked)
  const allCompleted = firstUncheckedIndex === -1

  function persistSession(nextAnswers, nextIndex, nextShowResult) {
    onSaveSession?.(moduleData.id, {
      answers: nextAnswers,
      currentIndex: nextIndex,
      showResult: nextShowResult,
    })
  }

  function goToQuestion(index) {
    const targetQuestion = moduleData.questions[index]
    const targetRecord = answers[targetQuestion.id]
    setCurrentIndex(index)
    setDraftSelected(targetRecord?.selected || '')
    setDraftConfidence(targetRecord?.confidence || '')
    setShowHint(false)
    persistSession(answers, index, false)
  }

  function handleSelectOption(letter) {
    if (isChecked) return
    setDraftSelected(letter)
  }

  function handleSelectConfidence(levelId) {
    if (isChecked) return
    setDraftConfidence((prev) => (prev === levelId ? '' : levelId))
  }

  function handleCheckAnswer() {
    if (!draftSelected || isChecked) return
    const nextAnswers = {
      ...answers,
      [currentQuestion.id]: {
        selected: draftSelected,
        confidence: draftConfidence,
        checked: true,
      },
    }
    setAnswers(nextAnswers)
    persistSession(nextAnswers, currentIndex, showResult)
  }

  function handleNextAction() {
    if (currentIndex < totalQuestions - 1) {
      goToQuestion(currentIndex + 1)
      return
    }

    if (allCompleted) {
      setShowResult(true)
      persistSession(answers, currentIndex, true)
    } else {
      goToQuestion(firstUncheckedIndex)
    }
  }

  function handleRetryFromStart() {
    setAnswers({})
    setCurrentIndex(0)
    setDraftSelected('')
    setDraftConfidence('')
    setShowHint(false)
    setShowResult(false)
    persistSession({}, 0, false)
  }

  if (showResult) {
    return (
      <PracticeResultView
        moduleData={moduleData}
        answers={answers}
        onRetry={handleRetryFromStart}
        onBack={onBack}
      />
    )
  }

  const nextButtonLabel = allCompleted ? 'Lihat hasil akhir' : 'Soal berikutnya'

  return (
    <main className="practice-screen">
      <div className="practice-shell">
        <div className="practice-main-column">
          <header className="practice-header">
            <button
              className="practice-back-btn"
              type="button"
              onClick={onBack}
              aria-label="Kembali ke beranda"
            >
              <PracticeIcon name="chevronLeft" size={20} />
            </button>
            <div className="practice-header-text">
              <h1>{moduleData.title}</h1>
              <p>
                Soal {currentIndex + 1} dari {totalQuestions} · {currentQuestion.level}
              </p>
            </div>
          </header>

          <div
            className="practice-progress"
            role="progressbar"
            aria-label="Progres pengerjaan soal"
            aria-valuemin={1}
            aria-valuemax={totalQuestions}
            aria-valuenow={currentIndex + 1}
          >
            {moduleData.questions.map((question, index) => {
              const record = answers[question.id]
              let segmentState = 'is-pending'

              if (index === currentIndex && !record?.checked) {
                segmentState = 'is-current'
              } else if (record?.checked) {
                segmentState =
                  record.selected === question.correctOption ? 'is-correct' : 'is-incorrect'
              }

              const isViewingCurrent = index === currentIndex
              const canJump = Boolean(record?.checked) || index === firstUncheckedIndex

              return (
                <button
                  key={question.id}
                  type="button"
                  className={`practice-progress-segment ${segmentState}${
                    isViewingCurrent ? ' is-viewing' : ''
                  }`}
                  onClick={() => {
                    if (canJump) {
                      goToQuestion(index)
                    }
                  }}
                  disabled={!canJump}
                  aria-label={`Soal ${index + 1}${
                    record?.checked
                      ? record.selected === question.correctOption
                        ? ' (Benar)'
                        : ' (Salah)'
                      : index === currentIndex
                        ? ' (Sedang dikerjakan)'
                        : ' (Belum dikerjakan)'
                  }`}
                />
              )
            })}
          </div>

          <section className="practice-question-card" aria-labelledby="practice-question-heading">
            <h2 id="practice-question-heading" className="practice-question-text">
              {currentQuestion.prompt}
            </h2>

            {currentQuestion.formula && (
              <div className="practice-formula-chip" aria-label="Rumus perhitungan">
                {currentQuestion.formula}
              </div>
            )}

            <QuestionVisual visual={currentQuestion.visual} />
          </section>

          <section className="practice-options" aria-label="Pilihan jawaban">
            {currentQuestion.options.map((option) => {
              const isSelected = activeSelected === option.letter
              const isOptionCorrect = option.letter === currentQuestion.correctOption

              let stateClass = ''
              if (isChecked) {
                if (isOptionCorrect) {
                  stateClass = 'is-correct'
                } else if (isSelected) {
                  stateClass = 'is-incorrect'
                }
              } else if (isSelected) {
                stateClass = 'is-selected'
              }

              return (
                <button
                  key={option.letter}
                  type="button"
                  className={`practice-option ${stateClass}`.trim()}
                  aria-pressed={isSelected}
                  disabled={isChecked}
                  onClick={() => handleSelectOption(option.letter)}
                >
                  <span className="practice-option-badge">{option.letter}</span>
                  <span className="practice-option-value">{option.value}</span>
                  {isChecked && isOptionCorrect && (
                    <span className="practice-option-status is-correct" aria-hidden="true">
                      <PracticeIcon name="check" size={16} />
                    </span>
                  )}
                  {isChecked && isSelected && !isOptionCorrect && (
                    <span className="practice-option-status is-incorrect" aria-hidden="true">
                      <PracticeIcon name="close" size={16} />
                    </span>
                  )}
                </button>
              )
            })}
          </section>

          <section className="practice-confidence" aria-labelledby="confidence-label">
            <p id="confidence-label" className="practice-confidence-label">
              Seberapa yakin dengan jawabanmu?
            </p>
            <div className="practice-confidence-grid" role="group" aria-labelledby="confidence-label">
              {CONFIDENCE_LEVELS.map((level) => {
                const isSelected = activeConfidence === level.id
                return (
                  <button
                    key={level.id}
                    type="button"
                    className={`practice-confidence-btn${isSelected ? ' is-selected' : ''}`}
                    aria-pressed={isSelected}
                    disabled={isChecked}
                    onClick={() => handleSelectConfidence(level.id)}
                  >
                    {level.label}
                  </button>
                )
              })}
            </div>
          </section>

          {showHint && (
            <section className="practice-hint-card" role="note" aria-label="Petunjuk soal">
              <div className="practice-hint-head">
                <span className="practice-hint-title">
                  <PracticeIcon name="lightbulb" size={17} />
                  <span>Petunjuk Soal</span>
                </span>
                <button
                  type="button"
                  className="practice-hint-close"
                  onClick={() => setShowHint(false)}
                  aria-label="Tutup petunjuk"
                >
                  <PracticeIcon name="close" size={16} />
                </button>
              </div>
              <p>{currentQuestion.hint}</p>
            </section>
          )}

          {isChecked && (
            <section
              className={`practice-feedback-card ${isAnswerCorrect ? 'is-correct' : 'is-incorrect'}`}
              role="status"
              aria-live="polite"
            >
              <div className="practice-feedback-head">
                <div className="practice-feedback-title">
                  <span className="practice-feedback-icon">
                    <PracticeIcon name={isAnswerCorrect ? 'check' : 'close'} size={16} />
                  </span>
                  <strong>
                    {isAnswerCorrect
                      ? 'Jawabanmu benar!'
                      : `Belum tepat · Jawaban benar: ${currentQuestion.correctOption}`}
                  </strong>
                </div>
                {activeConfidence && (
                  <span className="practice-feedback-confidence">
                    {getConfidenceLabel(activeConfidence)}
                  </span>
                )}
              </div>
              <p className="practice-feedback-explanation">{currentQuestion.explanation}</p>
            </section>
          )}
        </div>

        <footer className="practice-actions">
          <button
            type="button"
            className={`practice-hint-btn${showHint ? ' is-active' : ''}`}
            aria-expanded={showHint}
            onClick={() => setShowHint((prev) => !prev)}
          >
            Petunjuk
          </button>

          {!isChecked ? (
            <button
              type="button"
              className="practice-submit-btn"
              disabled={!draftSelected}
              onClick={handleCheckAnswer}
            >
              Periksa jawaban
            </button>
          ) : (
            <button
              type="button"
              className="practice-submit-btn is-ready"
              onClick={handleNextAction}
            >
              <span>{nextButtonLabel}</span>
              <PracticeIcon name="arrowRight" size={18} />
            </button>
          )}
        </footer>
      </div>
    </main>
  )
}
