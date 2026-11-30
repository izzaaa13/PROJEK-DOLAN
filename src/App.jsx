import './App.css'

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

function App() {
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
            aria-valuenow="58"
          >
            <span />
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

export default App
