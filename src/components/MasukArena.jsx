import { useState } from 'react'
import Icon from './Icons'

export default function MasukArena({ onBack }) {
  const [roomCode, setRoomCode] = useState('')
  const [nickname, setNickname] = useState('')
  const [feedback, setFeedback] = useState('')

  function handleRoomCodeChange(event) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 6)
    setRoomCode(digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits)
    setFeedback('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (roomCode.replace(/\s/g, '').length !== 6) {
      setFeedback('Masukkan kode room yang terdiri dari 6 angka.')
      return
    }

    if (!nickname.trim()) {
      setFeedback('Masukkan nama panggilan terlebih dahulu.')
      return
    }

    setFeedback('Kode room dan nama panggilan siap digunakan.')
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
            Masukkan kode yang tampil di smartboard kelas.
          </p>

          <form className="room-form" onSubmit={handleSubmit} noValidate>
            <label className="field-label" htmlFor="room-code">
              Kode room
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
              onChange={handleRoomCodeChange}
            />

            <label className="field-label nickname-label" htmlFor="nickname">
              Nama panggilan
            </label>
            <input
              className="nickname-input"
              id="nickname"
              type="text"
              autoComplete="nickname"
              maxLength={24}
              placeholder="Contoh: Rara"
              value={nickname}
              onChange={(event) => {
                setNickname(event.target.value)
                setFeedback('')
              }}
            />

            <button
              className="qr-scan-button"
              type="button"
              onClick={() => setFeedback('Pemindai QR belum tersedia. Masukkan kode secara manual.')}
            >
              <Icon name="qr" size={20} />
              Pindai QR di smartboard
            </button>

            {feedback && (
              <p className="join-feedback" role="status">
                {feedback}
              </p>
            )}

            <button className="enter-arena-button" type="submit">
              Masuk arena
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}