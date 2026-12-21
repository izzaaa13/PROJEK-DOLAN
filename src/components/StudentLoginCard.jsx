import { useState } from 'react'

export default function StudentLoginCard({
  title = 'Masuk akun siswa',
  description = 'Masukkan kode kelas dan NIS dari guru untuk memuat data langsung dari server.',
  onLogin,
  disabled = false,
}) {
  const [kodeKelas, setKodeKelas] = useState('')
  const [nis, setNis] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!kodeKelas.trim() || !nis.trim()) {
      setError('Masukkan kode kelas dan NIS yang diberikan oleh guru.')
      return
    }

    setIsSubmitting(true)
    try {
      await onLogin({
        kodeKelas: kodeKelas.trim().toUpperCase(),
        nis: nis.trim(),
      })
    } catch (err) {
      setError(err?.message || 'Tidak dapat masuk. Periksa kembali kode kelas dan NIS.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="state-card" aria-label={title}>
      <h2>{title}</h2>
      <p>{description}</p>
      <form className="state-login-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="inline-kode-kelas">Kode kelas</label>
        <input
          id="inline-kode-kelas"
          type="text"
          autoComplete="off"
          maxLength={10}
          placeholder="Contoh: KLS-7Q2"
          value={kodeKelas}
          onChange={(event) => setKodeKelas(event.target.value.toUpperCase())}
          disabled={isSubmitting || disabled}
          required
        />
        <label htmlFor="inline-nis">NIS</label>
        <input
          id="inline-nis"
          type="text"
          inputMode="numeric"
          autoComplete="username"
          maxLength={20}
          placeholder="Nomor induk siswa"
          value={nis}
          onChange={(event) => setNis(event.target.value)}
          disabled={isSubmitting || disabled}
          required
        />
        {error && (
          <p className="state-card-error" role="alert">
            {error}
          </p>
        )}
        <button className="state-card-button" type="submit" disabled={isSubmitting || disabled}>
          {isSubmitting ? 'Menghubungkan...' : 'Masuk & muat data'}
        </button>
      </form>
    </section>
  )
}
