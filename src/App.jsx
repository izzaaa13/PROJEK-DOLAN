import { useEffect, useState } from 'react'
import './App.css'
import Dashboard from './components/Dashboard'
import MasukArena from './components/MasukArena'
import SplashScreen from './components/SplashScreen'

function App() {
  const [progress, setProgress] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const [currentScreen, setCurrentScreen] = useState('home')

  useEffect(() => {
    const duration = 2800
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

  if (!isReady) {
    return <SplashScreen progress={progress} />
  }

  if (currentScreen === 'join') {
    return <MasukArena onBack={() => setCurrentScreen('home')} />
  }

  return <Dashboard onJoin={() => setCurrentScreen('join')} />
}

export default App
