import { useState } from 'react'
import Icon from './Icons'

export default function MasukArena({ onBack, onEnter }) {
  const [classCode, setClassCode] = useState('')
  const [studentNumber, setStudentNumber] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [feedback, setFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setFeedback('')

    const digits = roomCode.replace(/\D/g, '')
    if (!classCode.trim() || !studentNumber.trim()) {
      setFeedback('Masukkan kode kelas dan NIS yang diberikan oleh guru.')
      return
    }
    if (digits.length !== 6) {
      setFeedback('Masukkan kode room yang terdiri dari 6 angka.')
      return
    }

    setIsSubmitting(true)
    try {
      await onEnter({
        kodeKelas: classCode.trim(),
        nis: studentNumber.trim(),
        kodeRoom: digits,
      })
    } catch (error) {
      setFeedback(error.message || 'Tidak dapat bergabung ke sesi.')
    } finally {
      setIsSubmitting(false)
    }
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
          <h1 id="arena-title">Masuk arena kelas</h1>
          <p className="arena-description">
            Gunakan kode kelas dan NIS, lalu masukkan kode room yang tampil di layar dosen.
          </p>

          <form className="room-form" onSubmit={handleSubmit} noValidate>
            <label className="field-label" htmlFor="class-code">
              Kode kelas
            </label>
            <input
              className="nickname-input"
              id="class-code"
              type="text"
              autoComplete="off"
              maxLength={10}
              placeholder="Contoh: KLS-7Q2"
              value={classCode}
              onChange={(event) => setClassCode(event.target.value)}
              disabled={isSubmitting}
              required
            />

            <label className="field-label nickname-label" htmlFor="student-number">
              NIS
            </label>
            <input
              className="nickname-input"
              id="student-number"
              type="text"
              inputMode="numeric"
              autoComplete="username"
              maxLength={20}
              placeholder="Nomor induk siswa"
              value={studentNumber}
              onChange={(event) => setStudentNumber(event.target.value)}
              disabled={isSubmitting}
              required
            />

            <label className="field-label nickname-label" htmlFor="room-code">
              Kode room dosen
            </label>
            <input
              className="room-code-input"
              id="room-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={7}
              placeholder="482 913"
              value={roomCode}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, '').slice(0, 6)
                setRoomCode(digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits)
              }}
              disabled={isSubmitting}
              required
            />

            {feedback && (
              <p className="join-feedback" role="alert">
                {feedback}
              </p>
            )}

            <button className="enter-arena-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Menghubungkan...' : 'Masuk arena'}
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}
