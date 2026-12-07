import { useState } from 'react'
import Icon from './Icons'

const leaderboardData = {
  siswa: {
    'minggu ini': {
      currentRank: 2,
      currentName: 'Rara (kamu)',
      currentPoints: 940,
      leaders: [
        { name: 'Dimas', initials: 'DS', points: 1020, color: 'orange' },
        { name: 'Rara (kamu)', initials: 'RA', points: 940, color: 'mint', isCurrentUser: true },
        { name: 'Salsabila', initials: 'SP', points: 910, color: 'lavender' },
      ],
      rows: [
        { name: 'Fajar Ramadhan', initials: 'FR', points: 880, change: '▲ 2' },
        { name: 'Nadia Kusuma', initials: 'NK', points: 860, change: '▼ 1' },
        { name: 'Bagas Pratama', initials: 'BP', points: 820, change: '▲ 1' },
        { name: 'Intan Permata', initials: 'IP', points: 790, change: '—' },
      ],
    },
    'bulan ini': {
      currentRank: 3,
      currentName: 'Rara (kamu)',
      currentPoints: 3420,
      leaders: [
        { name: 'Dimas', initials: 'DS', points: 3860, color: 'orange' },
        { name: 'Salsabila', initials: 'SP', points: 3610, color: 'lavender' },
        { name: 'Rara (kamu)', initials: 'RA', points: 3420, color: 'mint', isCurrentUser: true },
      ],
      rows: [
        { name: 'Fajar Ramadhan', initials: 'FR', points: 3290, change: '▲ 1' },
        { name: 'Nadia Kusuma', initials: 'NK', points: 3150, change: '—' },
        { name: 'Bagas Pratama', initials: 'BP', points: 2980, change: '▼ 2' },
        { name: 'Intan Permata', initials: 'IP', points: 2810, change: '▲ 1' },
      ],
    },
  },
  tim: {
    'minggu ini': {
      currentRank: 2,
      currentName: 'XI IPA 2',
      currentPoints: 3420,
      leaders: [
        { name: 'XI IPA 1', initials: '1A', points: 3810, color: 'orange' },
        { name: 'XI IPA 2', initials: '2A', points: 3420, color: 'mint', isCurrentUser: true },
        { name: 'XI IPS 1', initials: '1S', points: 3190, color: 'lavender' },
      ],
      rows: [
        { name: 'XI IPA 3', initials: '3A', points: 3010, change: '▲ 1' },
        { name: 'XI IPS 2', initials: '2S', points: 2860, change: '▼ 1' },
        { name: 'XI IPS 3', initials: '3S', points: 2640, change: '▲ 2' },
        { name: 'XII IPA 1', initials: '1B', points: 2510, change: '—' },
      ],
    },
    'bulan ini': {
      currentRank: 3,
      currentName: 'XI IPA 2',
      currentPoints: 11940,
      leaders: [
        { name: 'XI IPA 1', initials: '1A', points: 13210, color: 'orange' },
        { name: 'XI IPS 1', initials: '1S', points: 12480, color: 'lavender' },
        { name: 'XI IPA 2', initials: '2A', points: 11940, color: 'mint', isCurrentUser: true },
      ],
      rows: [
        { name: 'XI IPA 3', initials: '3A', points: 11210, change: '▲ 1' },
        { name: 'XI IPS 2', initials: '2S', points: 10860, change: '—' },
        { name: 'XI IPS 3', initials: '3S', points: 10340, change: '▼ 2' },
        { name: 'XII IPA 1', initials: '1B', points: 9870, change: '▲ 1' },
      ],
    },
  },
}

function formatPoints(points) {
  return new Intl.NumberFormat('id-ID').format(points)
}

function PodiumItem({ entry, rank }) {
  return (
    <article className={`podium-item podium-item--${rank}`} aria-label={`Peringkat ${rank}: ${entry.name}`}>
      <div className={`podium-avatar podium-avatar--${entry.color} ${entry.isCurrentUser ? 'is-current-user' : ''}`}>
        {entry.initials}
      </div>
      <strong className="podium-name">{entry.name}</strong>
      <span className="podium-points">{formatPoints(entry.points)} poin</span>
      <div className={`podium-step podium-step--${rank}`} aria-hidden="true">
        {rank}
      </div>
    </article>
  )
}

export default function Peringkat({ hidden, onNavigate }) {
  const [category, setCategory] = useState('siswa')
  const [period, setPeriod] = useState('minggu ini')
  const leaderboard = leaderboardData[category][period]
  const podium = [
    { entry: leaderboard.leaders[1], rank: 2 },
    { entry: leaderboard.leaders[0], rank: 1 },
    { entry: leaderboard.leaders[2], rank: 3 },
  ]
  const pointsToFirst = Math.max(leaderboard.leaders[0].points - leaderboard.currentPoints, 0)

  return (
    <main className="leaderboard-page" hidden={hidden} aria-labelledby="leaderboard-title">
      <div className="leaderboard-content">
        <header className="leaderboard-header">
          <h1 id="leaderboard-title">Peringkat</h1>
          <span>XI IPA 2</span>
        </header>

        <div className="leaderboard-category" role="group" aria-label="Pilih jenis peringkat">
          {['siswa', 'tim'].map((option) => (
            <button
              className={category === option ? 'is-selected' : ''}
              key={option}
              type="button"
              aria-pressed={category === option}
              onClick={() => setCategory(option)}
            >
              {option === 'siswa' ? 'Siswa' : 'Tim'}
            </button>
          ))}
        </div>

        <div className="leaderboard-period" role="group" aria-label="Pilih periode peringkat">
          {['minggu ini', 'bulan ini'].map((option) => (
            <button
              className={period === option ? 'is-selected' : ''}
              key={option}
              type="button"
              aria-pressed={period === option}
              onClick={() => setPeriod(option)}
            >
              {option === 'minggu ini' ? 'Minggu ini' : 'Bulan ini'}
            </button>
          ))}
        </div>

        <section className="leaderboard-podium" aria-label="Tiga peringkat teratas">
          {podium.map(({ entry, rank }) => (
            <PodiumItem entry={entry} key={rank} rank={rank} />
          ))}
        </section>

        <ol className="leaderboard-list" start={4} aria-label="Peringkat berikutnya">
          {leaderboard.rows.map((entry, index) => (
            <li className="leaderboard-row" key={entry.name}>
              <span className="row-rank">{index + 4}</span>
              <span className="row-avatar" aria-hidden="true">{entry.initials}</span>
              <strong className="row-name">{entry.name}</strong>
              <span className={`row-change ${entry.change.startsWith('▲') ? 'is-up' : entry.change.startsWith('▼') ? 'is-down' : ''}`}>
                {entry.change}
              </span>
              <strong className="row-points">{formatPoints(entry.points)}</strong>
            </li>
          ))}
        </ol>

        <aside className="leaderboard-summary" aria-live="polite">
          <strong>#{leaderboard.currentRank}</strong>
          <span>
            {category === 'siswa' ? 'Kamu' : leaderboard.currentName}
            {pointsToFirst > 0
              ? ` · ${formatPoints(pointsToFirst)} poin lagi untuk naik ke #1`
              : ' · Kamu di peringkat #1!'}
          </span>
          <strong className="summary-points">{formatPoints(leaderboard.currentPoints)}</strong>
        </aside>
      </div>

      <nav className="bottom-navigation" aria-label="Navigasi utama">
        <a className="nav-item" href="#beranda" onClick={(event) => { event.preventDefault(); onNavigate('home') }}>
          <Icon name="home" size={21} />
          <span>Beranda</span>
        </a>
        <a className="nav-item" href="#latihan" onClick={(event) => { event.preventDefault(); onNavigate('lessons') }}>
          <Icon name="book" size={21} />
          <span>Latihan</span>
        </a>
        <a className="nav-item is-active" href="#peringkat" aria-current="page">
          <Icon name="trophy" size={21} />
          <span>Peringkat</span>
        </a>
        <a className="nav-item" href="#profil" onClick={(event) => { event.preventDefault(); onNavigate('home') }}>
          <Icon name="user" size={21} />
          <span>Profil</span>
        </a>
      </nav>
    </main>
  )
}
