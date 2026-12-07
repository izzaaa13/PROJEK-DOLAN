import { useState } from 'react'
import Icon from './Icons'
import { latihanList } from '../latihanData'

const categories = ['Semua', 'Matematika', 'Biologi', 'Sejarah']

function getStatusClass(status) {
  if (status === 'Sedang') return 'latihan-status--ongoing'
  if (status === 'Selesai') return 'latihan-status--complete'
  return 'latihan-status--new'
}

export default function Latihan({ onNavigate, onStart }) {
  const [activeCategory, setActiveCategory] = useState('Semua')
  const lastPractice = latihanList[0]
  const visibleLessons = activeCategory === 'Semua'
    ? latihanList
    : latihanList.filter((lesson) => lesson.category === activeCategory)

  function startLesson(lesson) {
    onStart(lesson)
  }

  return (
    <main className="latihan-screen">
      <div className="latihan-content">
        <header className="latihan-heading">
          <h1>Latihan</h1>
          <p>Belajar mandiri tanpa batas waktu. Nilainya tidak masuk rapor.</p>
        </header>

        <div className="latihan-categories" aria-label="Filter kategori latihan">
          {categories.map((category) => (
            <button
              className={`category-chip${activeCategory === category ? ' is-active' : ''}`}
              type="button"
              key={category}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {lastPractice.status === 'Sedang' && (
          <section className="continue-practice" aria-labelledby="continue-title">
            <p id="continue-title">Lanjutkan latihan terakhir</p>
            <h2>{lastPractice.title} · Bab 3</h2>
            <div
              className="practice-progress"
              role="progressbar"
              aria-label={`Progres ${lastPractice.title}`}
              aria-valuemin="0"
              aria-valuemax={lastPractice.totalQuestions}
              aria-valuenow={lastPractice.completedQuestions}
            >
              <span
                style={{
                  width: `${(lastPractice.completedQuestions / lastPractice.totalQuestions) * 100}%`,
                }}
              />
              <strong>
                {lastPractice.completedQuestions}/{lastPractice.totalQuestions}
              </strong>
            </div>
            <button type="button" onClick={() => startLesson(lastPractice)}>
              Lanjutkan
            </button>
          </section>
        )}

        <section className="all-practice" aria-labelledby="all-practice-title">
          <h2 id="all-practice-title">Semua latihan</h2>
          <div className="latihan-list">
            {visibleLessons.map((lesson) => (
              <button
                className="latihan-item"
                type="button"
                key={lesson.id}
                onClick={() => startLesson(lesson)}
                aria-label={`${lesson.title}, ${lesson.detail}, status ${lesson.status}. Mulai latihan`}
              >
                <span className={`latihan-badge latihan-badge--${lesson.id}`}>
                  {lesson.badge}
                </span>
                <span className="latihan-item-copy">
                  <strong>{lesson.title}</strong>
                  <span>{lesson.detail}</span>
                </span>
                <span className={`latihan-status ${getStatusClass(lesson.status)}`}>
                  {lesson.status}
                </span>
              </button>
            ))}
            {visibleLessons.length === 0 && (
              <p className="empty-practice">Belum ada latihan untuk kategori ini.</p>
            )}
          </div>
        </section>
      </div>

      <nav className="bottom-navigation" aria-label="Navigasi utama">
        <a
          className="nav-item"
          href="#beranda"
          onClick={(event) => {
            event.preventDefault()
            onNavigate('home')
          }}
        >
          <Icon name="home" size={21} />
          <span>Beranda</span>
        </a>
        <a className="nav-item is-active" href="#latihan" aria-current="page">
          <Icon name="book" size={21} />
          <span>Latihan</span>
        </a>
        <a
          className="nav-item"
          href="#peringkat"
          onClick={(event) => {
            event.preventDefault()
            onNavigate('ranking')
          }}
        >
          <Icon name="trophy" size={21} />
          <span>Peringkat</span>
        </a>
        <a className="nav-item" href="#profil">
          <Icon name="user" size={21} />
          <span>Profil</span>
        </a>
      </nav>
    </main>
  )
}
