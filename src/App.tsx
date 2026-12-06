import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionConfig } from 'framer-motion'
import { Header } from './components/Header'
import { DroneScrollShowcase } from './components/DroneScrollShowcase'
import { Preloader } from './components/Preloader'

gsap.registerPlugin(ScrollTrigger)

export function App() {
  const lenisRef = useRef<Lenis | null>(null)
  const [loadProgress, setLoadProgress] = useState(0)
  const [framesReady, setFramesReady] = useState(false)
  const [minDelayDone, setMinDelayDone] = useState(false)
  const [isExtracting, setIsExtracting] = useState(false)

  const isLoading = !(framesReady && minDelayDone)

  useEffect(() => {
    const minTimer = window.setTimeout(() => setMinDelayDone(true), 350)
    const safetyTimer = window.setTimeout(() => setFramesReady(true), 1500)
    return () => {
      window.clearTimeout(minTimer)
      window.clearTimeout(safetyTimer)
    }
  }, [])

  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (isLoading || isExtracting) {
      lenis.stop()
    } else {
      lenis.start()
    }
  }, [isLoading, isExtracting])

  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: false,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(update)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const handleNavigate = useCallback((targetId: string) => {
    const lenis = lenisRef.current
    if (lenis) {
      lenis.scrollTo(targetId, { duration: 1.1 })
      return
    }
    const el = document.querySelector(targetId)
    el?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-zinc-950 text-white selection:bg-white selection:text-zinc-950">
        <Preloader isLoading={isLoading} progress={loadProgress} />
        <Header onNavigate={handleNavigate} />
        <main>
          <DroneScrollShowcase
            isReady={!isLoading}
            onLoadProgress={setLoadProgress}
            onLoadComplete={() => setFramesReady(true)}
            onExtractingChange={setIsExtracting}
          />
        </main>
      </div>
    </MotionConfig>
  )
}

export default App
