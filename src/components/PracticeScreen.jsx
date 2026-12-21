import { useEffect, useRef, useState } from 'react'
import { ambilHasilLatihan, jawabLatihan } from '../services/studentApi'
import { useOnlineStatus } from '../utils/network'
import '../styles/practice.css'

const CONFIDENCE_OPTIONS = [
  { id: 'ragu', label: 'Ragu' },
  { id: 'cukup', label: 'Cukup' },
  { id: 'yakin', label: 'Yakin' },
]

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

function getConfidenceLabel(confidenceId) {
  return CONFIDENCE_OPTIONS.find((item) => item.id === confidenceId)?.label || ''
}

function PracticeResultView({
  session,
  hasilApi,
  loadingResult,
  resultError,
  retrying,
  onLoadResult,
  onRetry,
  onBackToLessons,
  onBackHome,
}) {
  const [filter, setFilter] = useState('all')

  const soalList = Array.isArray(session.soal) ? session.soal : []
  const answers = session.answers || {}
  const totalQuestions = hasilApi?.jumlahSoal ?? soalList.length

  const evaluated = soalList.map((question, index) => {
    const record = answers[question.id]
    return {
      question,
      number: index + 1,
      record,
      isAnswered: Boolean(record?.checked),
      isCorrect: Boolean(record?.checked && record.benar),
    }
  })

  const localCorrect = evaluated.filter((item) => item.isCorrect).length
  const localWrong = evaluated.filter((item) => item.isAnswered && !item.isCorrect).length
  const correctCount = hasilApi ? Number(hasilApi.jumlahBenar) || 0 : localCorrect
  const answeredCount = hasilApi
    ? Number(hasilApi.jumlahDijawab) || 0
    : evaluated.filter((item) => item.isAnswered).length
  const wrongCount = hasilApi
    ? Math.max(0, answeredCount - correctCount)
    : localWrong
  const unansweredCount = Math.max(0, totalQuestions - correctCount - wrongCount)

  // E6: Nilai akhir 0–100 dihitung sesuai jumlah jawaban benar.
  const score = totalQuestions > 0
    ? Math.round((correctCount / totalQuestions) * 100)
    : 0
  const speedPoints = hasilApi
    ? Number(hasilApi.skor) || 0
    : evaluated.reduce((sum, item) => sum + (Number(item.record?.poin) || 0), 0)

  const confidenceSummary = CONFIDENCE_OPTIONS.map((level) => ({
    ...level,
    count: evaluated.filter((item) => item.record?.yakin === level.id).length,
  }))

  const bloomEntries = hasilApi?.akurasiBloom
    ? Object.entries(hasilApi.akurasiBloom)
    : []

  const filteredItems = evaluated.filter((item) => {
    if (filter === 'correct') return item.isCorrect
    if (filter === 'wrong') return item.isAnswered && !item.isCorrect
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
            onClick={onBackToLessons}
            aria-label="Kembali ke daftar latihan"
          >
            <PracticeIcon name="chevronLeft" size={20} />
          </button>
          <div className="practice-header-text">
            <h1>Hasil Latihan</h1>
            <p>
              {session.kuisJudul} · {totalQuestions} soal selesai
            </p>
          </div>
        </header>

        {loadingResult && (
          <p className="practice-inline-notice" role="status">
            Menyinkronkan hasil latihan dengan server...
          </p>
        )}

        {resultError && (
          <div className="practice-inline-error" role="alert">
            <p>{resultError}</p>
            <button type="button" onClick={onLoadResult}>
              Muat ulang hasil
            </button>
          </div>
        )}

        <section className="practice-score-hero" aria-labelledby="practice-score-title">
          <div className="practice-score-badge">
            <PracticeIcon name="trophy" size={24} />
          </div>
          <div className="practice-score-copy">
            <span className="practice-score-label">Nilai Akhir (0–100)</span>
            <h2 id="practice-score-title">{score}</h2>
            <p>{scoreMessage}</p>
            <p className="practice-score-points">
              {correctCount} dari {totalQuestions} benar · +{speedPoints} poin
            </p>
          </div>
        </section>

        <section className="practice-result-stats" aria-label="Ringkasan hasil">
          <article className="practice-stat-box practice-stat-box--correct">
            <span>Benar</span>
            <strong>{correctCount}</strong>
          </article>
          <article className="practice-stat-box practice-stat-box--wrong">
            <span>Salah</span>
            <strong>{wrongCount}</strong>
          </article>
          <article className="practice-stat-box">
            <span>Kosong</span>
            <strong>{unansweredCount}</strong>
          </article>
        </section>

        {bloomEntries.length > 0 && (
          <section className="practice-confidence-summary" aria-label="Akurasi per level berpikir">
            <h3>Akurasi per level Bloom</h3>
            <div className="confidence-summary-pills">
              {bloomEntries.map(([bloom, akurasi]) => (
                <span className="confidence-summary-pill" key={bloom}>
                  {bloom}: <strong>{akurasi}%</strong>
                </span>
              ))}
            </div>
          </section>
        )}

        {confidenceSummary.some((item) => item.count > 0) && (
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
        )}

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
            {filteredItems.map(({ question, number, record, isAnswered, isCorrect }) => {
              const userText = !isAnswered
                ? 'Belum dijawab'
                : question.tipe === 'isian'
                  ? record.isian
                  : (() => {
                    const opt = question.opsi?.find((o) => o.id === Number(record.opsiId))
                    return opt ? `${opt.huruf}. ${opt.teks}` : record.opsiId
                  })()
              const confidenceText = getConfidenceLabel(record?.yakin)

              return (
                <article
                  className={`practice-review-card ${isCorrect ? 'is-correct' : 'is-wrong'}`}
                  key={question.id}
                >
                  <div className="review-card-top">
                    <span className="review-number">
                      Soal {number} · {question.bloom}
                    </span>
                    <div className="review-badges">
                      {confidenceText && (
                        <span className="review-confidence-badge">{confidenceText}</span>
                      )}
                      <span className={`review-status-badge ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
                        {!isAnswered ? 'Kosong' : isCorrect ? 'Benar' : 'Salah'}
                      </span>
                    </div>
                  </div>

                  <p className="review-question-text">{question.teks}</p>

                  <div className="review-answers-compare">
                    <div>
                      <span>Jawabanmu:</span>{' '}
                      <strong className={isCorrect ? 'text-correct' : 'text-wrong'}>
                        {userText}
                      </strong>
                    </div>
                    {isAnswered && !isCorrect && record?.kunciTeks && (
                      <div>
                        <span>Jawaban benar:</span>{' '}
                        <strong className="text-correct">
                          {record.kunciHuruf ? `${record.kunciHuruf}. ` : ''}{record.kunciTeks}
                        </strong>
                      </div>
                    )}
                  </div>

                  {record?.pembahasan && (
                    <div className="review-explanation">
                      <strong>Pembahasan:</strong> {record.pembahasan}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>

        <footer className="practice-result-footer">
          <button
            className="practice-btn-secondary"
            type="button"
            disabled={retrying}
            onClick={onRetry}
          >
            <PracticeIcon name="rotateCcw" size={18} />
            <span>{retrying ? 'Menyiapkan...' : 'Ulangi latihan'}</span>
          </button>
          <button className="practice-btn-primary" type="button" onClick={onBackHome}>
            <span>Kembali ke beranda</span>
          </button>
        </footer>
      </div>
    </main>
  )
}

export default function PracticeScreen({
  session,
  token,
  onUpdateSession,
  onRetry,
  onAuthExpired,
  onBackToLessons,
  onBackHome,
}) {
  const isOnline = useOnlineStatus()
  const soalList = Array.isArray(session?.soal) ? session.soal : []
  const totalQuestions = soalList.length
  const safeIndex = totalQuestions > 0
    ? Math.min(Math.max(0, Number(session?.currentIndex) || 0), totalQuestions - 1)
    : 0

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [loadingResult, setLoadingResult] = useState(false)
  const [resultError, setResultError] = useState('')
  const [retrying, setRetrying] = useState(false)
  const prevOnlineRef = useRef(isOnline)

  const answers = session?.answers || {}
  const showResult = Boolean(session?.showResult)
  const hasilApi = session?.hasilApi || null
  const currentQuestion = totalQuestions > 0 ? soalList[safeIndex] : null
  const savedRecord = currentQuestion ? answers[currentQuestion.id] : null
  const isChecked = Boolean(savedRecord?.checked)
  const draftSelected = currentQuestion ? (session?.draftSelected ?? '') : ''
  const draftIsian = currentQuestion ? (session?.draftIsian ?? '') : ''
  const draftConfidence = currentQuestion ? (session?.draftConfidence ?? '') : ''

  const loadHasilApi = async () => {
    if (!session?.percobaanId || !token) return
    setLoadingResult(true)
    setResultError('')
    try {
      const data = await ambilHasilLatihan(session.percobaanId, token)
      onUpdateSession({ ...session, showResult: true, hasilApi: data })
    } catch (err) {
      if (err?.status === 401) {
        onAuthExpired?.(err.message)
        return
      }
      setResultError(err?.message || 'Hasil belum dapat disinkronkan. Coba lagi.')
    } finally {
      setLoadingResult(false)
    }
  }

  useEffect(() => {
    if (showResult && !hasilApi && session?.percobaanId && token && isOnline) {
      loadHasilApi()
    }
  }, [showResult, session?.percobaanId])

  // G4: Muat ulang hasil otomatis saat koneksi kembali.
  useEffect(() => {
    const cameBackOnline = !prevOnlineRef.current && isOnline
    prevOnlineRef.current = isOnline
    if (cameBackOnline && showResult && !hasilApi && token) {
      loadHasilApi()
    }
  }, [isOnline])

  // E2: Jika latihan belum memiliki soal, tampilkan pesan yang jelas tanpa error/NaN.
  if (!session || totalQuestions === 0 || !currentQuestion) {
    return (
      <main className="practice-screen">
        <div className="practice-shell">
          <header className="practice-header">
            <button
              className="practice-back-btn"
              type="button"
              onClick={onBackToLessons}
              aria-label="Kembali ke daftar latihan"
            >
              <PracticeIcon name="chevronLeft" size={20} />
            </button>
            <div className="practice-header-text">
              <h1>{session?.kuisJudul || 'Latihan Mandiri'}</h1>
              <p>0 soal</p>
            </div>
          </header>

          <section className="practice-empty-card" role="status">
            <h2>Latihan belum punya soal</h2>
            <p>Guru belum menambahkan soal pada latihan ini. Silakan pilih latihan lain.</p>
            <button
              type="button"
              className="practice-submit-btn"
              onClick={onBackToLessons}
            >
              Kembali ke daftar latihan
            </button>
          </section>
        </div>
      </main>
    )
  }

  async function handleRetryClick() {
    setRetrying(true)
    setSubmitError('')
    setResultError('')
    try {
      await onRetry(session.kuisId)
    } catch (err) {
      if (err?.status === 401) {
        onAuthExpired?.(err.message)
        return
      }
      setResultError(err?.message || 'Tidak dapat mengulang latihan. Periksa koneksi lalu coba lagi.')
    } finally {
      setRetrying(false)
    }
  }

  if (showResult) {
    return (
      <PracticeResultView
        session={session}
        hasilApi={hasilApi}
        loadingResult={loadingResult}
        resultError={resultError}
        retrying={retrying}
        onLoadResult={loadHasilApi}
        onRetry={handleRetryClick}
        onBackToLessons={onBackToLessons}
        onBackHome={onBackHome}
      />
    )
  }

  const isIsian = currentQuestion.tipe === 'isian'
  const activeSelected = isChecked ? String(savedRecord.opsiId ?? '') : draftSelected
  const activeIsian = isChecked ? (savedRecord.isian ?? '') : draftIsian
  const activeConfidence = isChecked ? (savedRecord.yakin ?? '') : draftConfidence
  const canSubmit = !isChecked && !isSubmitting && (
    isIsian ? draftIsian.trim().length > 0 : Boolean(draftSelected)
  )

  function handleSelectOption(opsiId) {
    if (isChecked || isSubmitting) return
    setSubmitError('')
    onUpdateSession({
      ...session,
      draftSelected: String(opsiId),
    })
  }

  function handleChangeIsian(value) {
    if (isChecked || isSubmitting) return
    setSubmitError('')
    onUpdateSession({
      ...session,
      draftIsian: value,
    })
  }

  function handleSelectConfidence(levelId) {
    if (isChecked || isSubmitting) return
    onUpdateSession({
      ...session,
      draftConfidence: draftConfidence === levelId ? '' : levelId,
    })
  }

  async function handleCheckAnswer() {
    if (!canSubmit) return
    setIsSubmitting(true)
    setSubmitError('')

    const startedAt = Number(session.questionStartedAt) || Date.now()
    const waktuMs = Math.max(0, Math.round(Date.now() - startedAt))
    const yakin = draftConfidence || undefined

    const payload = isIsian
      ? { soalId: currentQuestion.id, isian: draftIsian.trim(), waktuMs, ...(yakin ? { yakin } : {}) }
      : { soalId: currentQuestion.id, opsiId: Number(draftSelected), waktuMs, ...(yakin ? { yakin } : {}) }

    try {
      const response = await jawabLatihan(session.percobaanId, payload, token)
      const nextAnswers = {
        ...answers,
        [currentQuestion.id]: {
          checked: true,
          opsiId: isIsian ? null : Number(draftSelected),
          isian: isIsian ? draftIsian.trim() : null,
          yakin: draftConfidence || '',
          benar: Boolean(response.benar),
          kunciHuruf: response.kunciHuruf ?? null,
          kunciTeks: response.kunciTeks ?? '',
          pembahasan: response.pembahasan ?? '',
          poin: Number(response.poin) || 0,
        },
      }
      onUpdateSession({
        ...session,
        answers: nextAnswers,
        percobaanSelesai: Boolean(response.percobaanSelesai),
      })
    } catch (err) {
      if (err?.status === 401) {
        onAuthExpired?.(err.message)
        return
      }
      setSubmitError(err?.message || 'Jawaban gagal dikirim. Periksa koneksi internet lalu coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleNextAction() {
    if (safeIndex < totalQuestions - 1) {
      const nextIndex = safeIndex + 1
      const nextQuestion = soalList[nextIndex]
      const nextRecord = answers[nextQuestion.id]
      onUpdateSession({
        ...session,
        currentIndex: nextIndex,
        draftSelected: nextRecord?.opsiId ? String(nextRecord.opsiId) : '',
        draftIsian: nextRecord?.isian ?? '',
        draftConfidence: nextRecord?.yakin ?? '',
        questionStartedAt: Date.now(),
      })
      setSubmitError('')
      return
    }

    onUpdateSession({
      ...session,
      showResult: true,
    })
  }

  const isAnswerCorrect = isChecked && Boolean(savedRecord?.benar)
  const isLastQuestion = safeIndex === totalQuestions - 1
  const nextButtonLabel = isLastQuestion ? 'Lihat hasil akhir' : 'Lanjut'

  return (
    <main className="practice-screen">
      <div className="practice-shell">
        <div className="practice-main-column">
          <header className="practice-header">
            <button
              className="practice-back-btn"
              type="button"
              onClick={onBackToLessons}
              aria-label="Kembali ke daftar latihan"
            >
              <PracticeIcon name="chevronLeft" size={20} />
            </button>
            <div className="practice-header-text">
              <h1>{session.kuisJudul}</h1>
              <p>
                Soal {safeIndex + 1} dari {totalQuestions} · {currentQuestion.bloom}
              </p>
            </div>
          </header>

          <div
            className="practice-progress"
            role="progressbar"
            aria-label="Progres pengerjaan soal"
            aria-valuemin={1}
            aria-valuemax={totalQuestions}
            aria-valuenow={safeIndex + 1}
          >
            {soalList.map((question, index) => {
              const record = answers[question.id]
              let segmentState = 'is-pending'

              if (index === safeIndex && !record?.checked) {
                segmentState = 'is-current'
              } else if (record?.checked) {
                segmentState = record.benar ? 'is-correct' : 'is-incorrect'
              }

              return (
                <span
                  key={question.id}
                  className={`practice-progress-segment ${segmentState}${
                    index === safeIndex ? ' is-viewing' : ''
                  }`}
                />
              )
            })}
          </div>

          {!isOnline && (
            <p className="practice-inline-error" role="alert">
              Koneksi internet terputus. Jawabanmu tetap tersimpan sementara di perangkat.
            </p>
          )}

          <section className="practice-question-card" aria-labelledby="practice-question-heading">
            <h2 id="practice-question-heading" className="practice-question-text">
              {currentQuestion.teks}
            </h2>
          </section>

          {isIsian ? (
            <section className="practice-isian-box" aria-label="Jawaban isian">
              <label htmlFor="practice-isian-input">Ketik jawabanmu</label>
              <input
                id="practice-isian-input"
                type="text"
                value={activeIsian}
                onChange={(event) => handleChangeIsian(event.target.value)}
                disabled={isChecked || isSubmitting}
                placeholder="Masukkan jawaban..."
              />
            </section>
          ) : (
            <section className="practice-options" aria-label="Pilihan jawaban">
              {(currentQuestion.opsi || []).map((option) => {
                const isSelected = activeSelected === String(option.id)
                const isOptionCorrect = isChecked && savedRecord?.kunciHuruf === option.huruf

                let stateClass = ''
                if (isChecked) {
                  if (isOptionCorrect) {
                    stateClass = 'is-correct'
                  } else if (isSelected && !savedRecord?.benar) {
                    stateClass = 'is-incorrect'
                  }
                } else if (isSelected) {
                  stateClass = 'is-selected'
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`practice-option ${stateClass}`.trim()}
                    aria-pressed={isSelected}
                    disabled={isChecked || isSubmitting}
                    onClick={() => handleSelectOption(option.id)}
                  >
                    <span className="practice-option-badge">{option.huruf}</span>
                    <span className="practice-option-value">{option.teks}</span>
                    {isChecked && isOptionCorrect && (
                      <span className="practice-option-status is-correct" aria-hidden="true">
                        <PracticeIcon name="check" size={16} />
                      </span>
                    )}
                    {isChecked && isSelected && !savedRecord?.benar && (
                      <span className="practice-option-status is-incorrect" aria-hidden="true">
                        <PracticeIcon name="close" size={16} />
                      </span>
                    )}
                  </button>
                )
              })}
            </section>
          )}

          <section className="practice-confidence" aria-labelledby="confidence-label">
            <p id="confidence-label" className="practice-confidence-label">
              Seberapa yakin dengan jawabanmu? (opsional)
            </p>
            <div className="practice-confidence-grid" role="group" aria-labelledby="confidence-label">
              {CONFIDENCE_OPTIONS.map((level) => {
                const isSelected = activeConfidence === level.id
                return (
                  <button
                    key={level.id}
                    type="button"
                    className={`practice-confidence-btn${isSelected ? ' is-selected' : ''}`}
                    aria-pressed={isSelected}
                    disabled={isChecked || isSubmitting}
                    onClick={() => handleSelectConfidence(level.id)}
                  >
                    {level.label}
                  </button>
                )
              })}
            </div>
          </section>

          {submitError && (
            <div className="practice-inline-error" role="alert">
              <p>{submitError}</p>
            </div>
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
                      ? 'Benar! Jawabanmu tepat.'
                      : `Belum tepat · Jawaban benar: ${savedRecord?.kunciHuruf ? `${savedRecord.kunciHuruf}. ` : ''}${savedRecord?.kunciTeks || ''}`}
                  </strong>
                </div>
                {activeConfidence && (
                  <span className="practice-feedback-confidence">
                    {getConfidenceLabel(activeConfidence)}
                  </span>
                )}
              </div>
              {savedRecord?.pembahasan && (
                <p className="practice-feedback-explanation">{savedRecord.pembahasan}</p>
              )}
            </section>
          )}
        </div>

        <footer className="practice-actions">
          {!isChecked ? (
            <button
              type="button"
              className="practice-submit-btn"
              disabled={!canSubmit}
              onClick={handleCheckAnswer}
            >
              {isSubmitting ? 'Memeriksa...' : 'Periksa jawaban'}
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
