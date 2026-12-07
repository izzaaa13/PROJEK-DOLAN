import DolanMark from './DolanMark'

export default function SplashScreen({ progress }) {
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
            aria-valuenow={Math.round(progress)}
          >
            <span style={{ width: `${progress}%` }} />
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