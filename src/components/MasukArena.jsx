import { useEffect, useState } from 'react'
import Icon from './Icons'

function createRoomCode() {
  const digits = String(Math.floor(100000 + Math.random() * 900000))
  return `${digits.slice(0, 3)} ${digits.slice(3)}`
}

export default function MasukArena({ onBack, onEnter }) {
  const [roomCode, setRoomCode] = useState(createRoomCode)
  const [nickname, setNickname] = useState('')
  const [feedback, setFeedback] = useState('')
  const [qrDataUrl, setQrDataUrl] = useState('')

  useEffect(() => {
    let isActive = true

    async function generateQrCode() {
      const digits = roomCode.replace(/\s/g, '')
      const url = new URL(window.location.href)
      url.search = ''
      url.hash = ''
      url.searchParams.set('room', digits)

      const { default: QRCode } = await import('qrcode')
      const dataUrl = await QRCode.toDataURL(url.toString(), {
        width: 220,
        margin: 2,
        color: {
          dark: '#10132f',
          light: '#ffffff',
        },
      })

      if (isActive) {
        setQrDataUrl(dataUrl)
      }
    }

    generateQrCode().catch(() => {
      if (isActive) {
        setFeedback('QR code tidak dapat dibuat.')
      }
    })

    return () => {
      isActive = false
    }
  }, [roomCode])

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

    onEnter(nickname.trim())
  }

  function createNewRoomCode() {
    setRoomCode(createRoomCode())
    setFeedback('')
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
            QR room dibuat otomatis untuk arena kelas ini.
          </p>

          <form className="room-form" onSubmit={handleSubmit} noValidate>
            <section className="room-qr-card" aria-label={`QR code room ${roomCode}`}>
              {qrDataUrl ? (
                <img src={qrDataUrl} alt={`QR code untuk room ${roomCode}`} />
              ) : (
                <div className="room-qr-loading">Membuat QR...</div>
              )}
              <strong>{roomCode}</strong>
              <span>Kode room</span>
              <button type="button" onClick={createNewRoomCode}>
                Buat QR baru
              </button>
            </section>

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
