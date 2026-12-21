import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import Dashboard from './components/Dashboard'
import Latihan from './components/Latihan'
import MasukArena from './components/MasukArena'
import Peringkat from './components/Peringkat'
import PracticeScreen from './components/PracticeScreen'
import Profil from './components/Profil'
import SesiSiswa from './components/SesiSiswa'
import SplashScreen from './components/SplashScreen'
import { gabungSesi, masukSiswa, mulaiLatihan } from './services/studentApi'
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from './utils/storage'

const VALID_SCREENS = new Set([
  'home',
  'lessons',
  'practice',
  'ranking',
  'profile',
  'join',
  'live',
])

function readInitialAuth() {
  const saved = readStorage(STORAGE_KEYS.AUTH, null)
  if (saved?.token && saved?.student) {
    return { student: saved.student, token: saved.token }
  }
  return { student: null, token: '' }
}

function readInitialPractice() {
  const saved = readStorage(STORAGE_KEYS.PRACTICE, null)
  if (saved && saved.percobaanId && Array.isArray(saved.soal)) {
    return saved
  }
  return null
}

function readInitialRoute(auth, practice) {
  const saved = readStorage(STORAGE_KEYS.ROUTE, null)
  if (!saved || !VALID_SCREENS.has(saved.screen)) {
    return { screen: 'home', profileMenu: '', activeSession: null }
  }
  // Jangan pulihkan layar live tanpa token atau data sesi.
  if (saved.screen === 'live' && (!auth.token || !saved.activeSession)) {
    return { screen: 'home', profileMenu: '', activeSession: null }
  }
  // Jangan pulihkan layar practice tanpa token atau sesi latihan.
  if (saved.screen === 'practice' && (!auth.token || !practice)) {
    return { screen: 'lessons', profileMenu: '', activeSession: null }
  }
  return {
    screen: saved.screen,
    profileMenu: saved.profileMenu || '',
    activeSession: saved.activeSession || null,
  }
}

function App() {
  const initialAuthRef = useRef(null)
  const initialPracticeRef = useRef(null)
  const initialRouteRef = useRef(null)
  if (initialAuthRef.current === null) {
    initialAuthRef.current = readInitialAuth()
    initialPracticeRef.current = readInitialPractice()
    initialRouteRef.current = readInitialRoute(initialAuthRef.current, initialPracticeRef.current)
  }

  const [progress, setProgress] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const [currentScreen, setCurrentScreen] = useState(initialRouteRef.current.screen)
  const [profileMenu, setProfileMenu] = useState(initialRouteRef.current.profileMenu)
  const [student, setStudent] = useState(initialAuthRef.current.student)
  const [studentToken, setStudentToken] = useState(initialAuthRef.current.token)
  const [activeSession, setActiveSession] = useState(initialRouteRef.current.activeSession)
  const [activePractice, setActivePractice] = useState(initialPracticeRef.current)
  const [authNotice, setAuthNotice] = useState('')
  const historyReadyRef = useRef(false)

  // Simpan auth secara otomatis (G2: aman saat menekan tombol Home).
  useEffect(() => {
    if (student && studentToken) {
      writeStorage(STORAGE_KEYS.AUTH, { student, token: studentToken })
    } else {
      removeStorage(STORAGE_KEYS.AUTH)
    }
  }, [student, studentToken])

  // Simpan progres latihan secara otomatis (G2).
  useEffect(() => {
    if (activePractice) {
      writeStorage(STORAGE_KEYS.PRACTICE, activePractice)
    } else {
      removeStorage(STORAGE_KEYS.PRACTICE)
    }
  }, [activePractice])

  // Simpan rute aktif agar ketika kembali dari Home tetap di layar & sesi yang sama (G2).
  useEffect(() => {
    writeStorage(STORAGE_KEYS.ROUTE, {
      screen: currentScreen,
      profileMenu,
      activeSession: currentScreen === 'live' ? activeSession : null,
    })
  }, [activeSession, currentScreen, profileMenu])

  // G2: Pastikan state langsung tersimpan saat aplikasi masuk background (Android Home).
  useEffect(() => {
    const flushState = () => {
      if (activePractice) {
        writeStorage(STORAGE_KEYS.PRACTICE, activePractice)
      }
      writeStorage(STORAGE_KEYS.ROUTE, {
        screen: currentScreen,
        profileMenu,
        activeSession: currentScreen === 'live' ? activeSession : null,
      })
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') flushState()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pagehide', flushState)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('pagehide', flushState)
    }
  }, [activePractice, activeSession, currentScreen, profileMenu])

  // G1: Sinkronisasi navigasi dengan History API agar tombol Back bawaan Android
  // mengarahkan ke halaman sebelumnya tanpa langsung menutup aplikasi.
  const navigateTo = useCallback((nextScreen, { replace = false, nextProfileMenu = '' } = {}) => {
    const safeScreen = VALID_SCREENS.has(nextScreen) ? nextScreen : 'home'
    const nextState = { dolanNav: true, screen: safeScreen, profileMenu: nextProfileMenu }
    try {
      if (replace) {
        window.history.replaceState(nextState, '', `#${safeScreen}`)
      } else {
        window.history.pushState(nextState, '', `#${safeScreen}`)
      }
    } catch {
      // Abaikan apabila History API tidak tersedia.
    }
    setProfileMenu(nextProfileMenu)
    setCurrentScreen(safeScreen)
  }, [])

  // D4: Kembali ke Beranda dan bersihkan riwayat sesi/soal agar tidak kembali ke soal sebelumnya.
  const goHomeReset = useCallback(() => {
    setActiveSession(null)
    removeStorage(STORAGE_KEYS.LIVE)
    try {
      window.history.replaceState({ dolanNav: true, screen: 'home', profileMenu: '' }, '', '#home')
    } catch {
      // Abaikan bila gagal.
    }
    setProfileMenu('')
    setCurrentScreen('home')
  }, [])

  const handleProfileMenuChange = useCallback((menu) => {
    if (menu) {
      try {
        window.history.pushState({ dolanNav: true, screen: 'profile', profileMenu: menu }, '', '#profile')
      } catch {
        // Abaikan bila gagal.
      }
    } else {
      try {
        window.history.replaceState({ dolanNav: true, screen: 'profile', profileMenu: '' }, '', '#profile')
      } catch {
        // Abaikan bila gagal.
      }
    }
    setProfileMenu(menu)
  }, [])

  useEffect(() => {
    if (!historyReadyRef.current) {
      historyReadyRef.current = true
      try {
        window.history.replaceState(
          { dolanNav: true, screen: currentScreen, profileMenu },
          '',
          `#${currentScreen}`,
        )
      } catch {
        // Abaikan bila gagal.
      }
    }

    const handlePopState = (event) => {
      const state = event.state
      if (state?.dolanNav && VALID_SCREENS.has(state.screen)) {
        setProfileMenu(state.profileMenu || '')
        setCurrentScreen(state.screen)
        return
      }
      // Jika tidak ada state riwayat tersisa, arahkan ke Beranda dulu agar tidak langsung keluar.
      setProfileMenu('')
      setCurrentScreen('home')
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const duration = 2200
    const startedAt = Date.now()
    const timer = window.setInterval(() => {
      const nextProgress = Math.min(((Date.now() - startedAt) / duration) * 100, 100)
      setProgress(nextProgress)

      if (nextProgress === 100) {
        window.clearInterval(timer)
        setIsReady(true)
      }
    }, 32)

    return () => window.clearInterval(timer)
  }, [])

  const handleAuthExpired = useCallback((message) => {
    setStudent(null)
    setStudentToken('')
    setActiveSession(null)
    setActivePractice(null)
    removeStorage(STORAGE_KEYS.AUTH)
    removeStorage(STORAGE_KEYS.PRACTICE)
    removeStorage(STORAGE_KEYS.LIVE)
    setAuthNotice(message || 'Sesi login berakhir. Silakan masuk ulang.')
    navigateTo('profile', { replace: true, nextProfileMenu: 'switchAccount' })
  }, [navigateTo])

  const handleStudentLogin = useCallback(async ({ kodeKelas, nis }) => {
    const login = await masukSiswa(kodeKelas, nis)
    setAuthNotice('')
    setStudent(login.siswa)
    setStudentToken(login.token)
    setActiveSession(null)
    setActivePractice(null)
    removeStorage(STORAGE_KEYS.PRACTICE)
    removeStorage(STORAGE_KEYS.LIVE)
    return login
  }, [])

  // E3 & E7: Selalu mulai percobaan baru dari soal pertama (indeks 0) dengan state bersih.
  const handleStartPractice = useCallback(async (kuisId, fallbackTitle = 'Latihan Mandiri') => {
    if (!studentToken) {
      navigateTo('profile', { nextProfileMenu: 'switchAccount' })
      return
    }
    const started = await mulaiLatihan(kuisId, studentToken)
    const freshSession = {
      percobaanId: started.percobaanId,
      kuisId: started.kuisId ?? kuisId,
      kuisJudul: started.kuisJudul || fallbackTitle,
      soal: Array.isArray(started.soal) ? started.soal : [],
      currentIndex: 0,
      answers: {},
      draftSelected: '',
      draftIsian: '',
      draftConfidence: '',
      questionStartedAt: Date.now(),
      percobaanSelesai: false,
      showResult: false,
      hasilApi: null,
    }
    setActivePractice(freshSession)
    writeStorage(STORAGE_KEYS.PRACTICE, freshSession)
    navigateTo('practice')
  }, [navigateTo, studentToken])

  if (!isReady) {
    return <SplashScreen progress={progress} />
  }

  if (currentScreen === 'lessons') {
    return (
      <Latihan
        token={studentToken}
        activePractice={activePractice}
        onLogin={handleStudentLogin}
        onAuthExpired={handleAuthExpired}
        onNavigate={(screen) => navigateTo(screen)}
        onResumePractice={() => navigateTo('practice')}
        onStartLesson={(lesson) => handleStartPractice(lesson.id, lesson.judul)}
      />
    )
  }

  if (currentScreen === 'practice') {
    return (
      <PracticeScreen
        session={activePractice}
        token={studentToken}
        onUpdateSession={(updated) => setActivePractice(updated)}
        onRetry={(kuisId) => handleStartPractice(kuisId, activePractice?.kuisJudul)}
        onAuthExpired={handleAuthExpired}
        onBackToLessons={() => navigateTo('lessons', { replace: true })}
        onBackHome={goHomeReset}
      />
    )
  }

  if (currentScreen === 'join') {
    return (
      <MasukArena
        onBack={() => navigateTo('home', { replace: true })}
        onEnter={async ({ kodeKelas, nis, kodeRoom }) => {
          const login = await masukSiswa(kodeKelas, nis)
          const bergabung = await gabungSesi(kodeRoom, login.token)
          setAuthNotice('')
          setStudent(login.siswa)
          setStudentToken(login.token)
          setActiveSession(bergabung.sesi)
          navigateTo('live')
        }}
      />
    )
  }

  if (currentScreen === 'live') {
    if (!activeSession || !studentToken) {
      return (
        <Dashboard
          student={student}
          token={studentToken}
          activePractice={activePractice}
          onJoin={() => navigateTo('join')}
          onNavigate={(screen) => navigateTo(screen)}
          onAuthExpired={handleAuthExpired}
          onResumePractice={() => navigateTo('practice')}
          onStartLesson={(lesson) => handleStartPractice(lesson.id, lesson.judul)}
        />
      )
    }

    return (
      <SesiSiswa
        siswa={student}
        sesi={activeSession}
        token={studentToken}
        onExit={goHomeReset}
      />
    )
  }

  if (currentScreen === 'ranking') {
    return (
      <Peringkat
        student={student}
        token={studentToken}
        onLogin={handleStudentLogin}
        onAuthExpired={handleAuthExpired}
        onNavigate={(screen) => navigateTo(screen)}
      />
    )
  }

  if (currentScreen === 'profile') {
    return (
      <>
        {authNotice && (
          <p className="global-auth-notice" role="alert">
            {authNotice}
            <button type="button" onClick={() => setAuthNotice('')}>Tutup</button>
          </p>
        )}
        <Profil
          student={student}
          token={studentToken}
          activeMenu={profileMenu}
          onMenuChange={handleProfileMenuChange}
          onNavigate={(screen) => navigateTo(screen)}
          onAuthExpired={handleAuthExpired}
          onSwitchAccount={handleStudentLogin}
        />
      </>
    )
  }

  return (
    <Dashboard
      student={student}
      token={studentToken}
      activePractice={activePractice}
      onJoin={() => navigateTo('join')}
      onNavigate={(screen) => navigateTo(screen)}
      onAuthExpired={handleAuthExpired}
      onResumePractice={() => navigateTo('practice')}
      onStartLesson={(lesson) => handleStartPractice(lesson.id, lesson.judul)}
    />
  )
}

export default App
