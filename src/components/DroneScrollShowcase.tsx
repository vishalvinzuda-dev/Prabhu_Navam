import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import StrokeText from './StrokeText'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const TOTAL_FRAMES = 67

const CHAPTERS = [
  {
    id: 'overview',
    eyebrow: '01 / Approach',
    title: 'Navam Building',
    subtitle: 'Scroll to fly through the aerial sequence.',
  },
  {
    id: 'elevation',
    eyebrow: '02 / Elevation',
    title: 'Sculpted Geometry',
    subtitle: 'Clean lines rising with balanced proportion and light.',
  },
  {
    id: 'facade',
    eyebrow: '03 / Facade',
    title: 'Precision in Motion',
    subtitle: 'Every angle frames the surrounding skyline.',
  },
  {
    id: 'summit',
    eyebrow: '04 / Horizon',
    title: 'Elevated Perspective',
    subtitle: 'Designed to stand timelessly above the city.',
  },
] as const

function getFramePath(index: number) {
  const padded = String(index).padStart(6, '0')
  return `/frames/frame_${padded}.webp`
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
) {
  if (!img.complete || img.naturalWidth === 0) return

  const imgRatio = img.naturalWidth / img.naturalHeight
  const canvasRatio = width / height

  let drawWidth = width
  let drawHeight = height
  let offsetX = 0
  let offsetY = 0

  if (canvasRatio > imgRatio) {
    drawWidth = width
    drawHeight = width / imgRatio
    offsetY = (height - drawHeight) / 2
  } else {
    drawHeight = height
    drawWidth = height * imgRatio
    offsetX = (width - drawWidth) / 2
  }

  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight)
}

interface DroneScrollShowcaseProps {
  isReady?: boolean
  onLoadProgress?: (progress: number) => void
  onLoadComplete?: () => void
}

export function DroneScrollShowcase({
  isReady = true,
  onLoadProgress,
  onLoadComplete,
}: DroneScrollShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imagesRef = useRef<HTMLImageElement[]>([])
  const currentFrameRef = useRef(0)

  const [activeChapter, setActiveChapter] = useState(0)
  const [loadedCount, setLoadedCount] = useState(0)

  // Preload all 21 drone frames
  useEffect(() => {
    let isMounted = true
    let settled = 0
    const loadedImages: HTMLImageElement[] = new Array(TOTAL_FRAMES)

    const handleSettled = () => {
      if (!isMounted) return
      settled += 1
      setLoadedCount(settled)
      const pct = (settled / TOTAL_FRAMES) * 100
      onLoadProgress?.(pct)
      if (settled >= TOTAL_FRAMES) {
        onLoadComplete?.()
      }
    }

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image()
      img.src = getFramePath(i)
      img.onload = () => {
        if (!isMounted) return
        if (i === 0 && canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d')
          if (ctx) {
            drawCoverImage(
              ctx,
              img,
              canvasRef.current.clientWidth,
              canvasRef.current.clientHeight,
            )
          }
        }
        handleSettled()
      }
      img.onerror = handleSettled
      loadedImages[i] = img
    }

    imagesRef.current = loadedImages

    return () => {
      isMounted = false
    }
  }, [])

  // Keep canvas crisp on resize
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = window.innerWidth
      const height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const img = imagesRef.current[currentFrameRef.current]
      if (img) {
        drawCoverImage(ctx, img, width, height)
      }
    }

    syncCanvasSize()
    window.addEventListener('resize', syncCanvasSize)
    return () => window.removeEventListener('resize', syncCanvasSize)
  }, [])

  // GSAP ScrollTrigger scrub + scroll snap across 4 chapters
  useGSAP(
    () => {
      const container = containerRef.current
      const canvas = canvasRef.current
      if (!container || !canvas) return

      const playhead = { frame: 0 }
      const snapPoints = CHAPTERS.map((_, i) => i / (CHAPTERS.length - 1))

      const renderFrame = (frameIndex: number) => {
        const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameIndex)))
        if (clamped === currentFrameRef.current && imagesRef.current[clamped]?.complete) {
          return
        }
        currentFrameRef.current = clamped
        const ctx = canvas.getContext('2d')
        const img = imagesRef.current[clamped]
        if (ctx && img) {
          drawCoverImage(ctx, img, canvas.clientWidth, canvas.clientHeight)
        }
      }

      gsap.to(playhead, {
        frame: TOTAL_FRAMES - 1,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          snap: {
            snapTo: snapPoints,
            duration: { min: 0.3, max: 0.65 },
            delay: 0.08,
            ease: 'power2.inOut',
          },
          onUpdate: (self) => {
            renderFrame(playhead.frame)
            const nextChapter = Math.min(
              CHAPTERS.length - 1,
              Math.round(self.progress * (CHAPTERS.length - 1)),
            )
            setActiveChapter(nextChapter)
          },
        },
      })
    },
    { scope: containerRef },
  )

  const chapter = CHAPTERS[activeChapter]
  const hasFirstFrame = loadedCount > 0

  return (
    <section
      ref={containerRef}
      id="overview"
      aria-label="Navam aerial drone scroll sequence"
      className="relative h-[400vh] bg-zinc-950"
    >
      {/* Anchor markers for navigation & visual reference */}
      <div id="elevation" className="pointer-events-none absolute top-[100vh] h-px w-full" />

      {/* Sticky full-viewport canvas */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          className="block h-full w-full object-cover"
        />

        {/* Subtle vignette for text legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-zinc-950/55" />

        {/* Loading state before first frame */}
        {!hasFirstFrame && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950">
            <p className="text-xs tracking-[0.25em] text-zinc-400 uppercase">
              Loading aerial frames...
            </p>
          </div>
        )}

        {/* Chapter overlay */}
        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-6 pb-16 sm:pb-24">
          <AnimatePresence mode="wait">
            {activeChapter === 0 ? (
              isReady && (
                <motion.div
                  key="hero-prabhu-navam"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full"
                >
                  <div className="pointer-events-auto text-white">
                    <StrokeText
                      text="Prabhu Navam"
                      strokeColor="#A78BFA"
                      strokeStyle="solid"
                      strokeWidth={1.4}
                      dashLength={10}
                      drawDuration={1.6}
                      fillDelay={0.2}
                      stagger={0.05}
                      ease="power2.out"
                      trigger="mount"
                      fillMode="wipe"
                      wipeFrom="left"
                      fontSize={128}
                      fontWeight={800}
                      letterSpacing={-4}
                      marching={false}
                      hoverRedraw
                      shadow={false}
                      fontFamily="'Bezovka', sans-serif"
                      reverse={false}
                    />
                  </div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                    className="mt-6 flex items-center justify-center gap-2 text-xs tracking-[0.2em] text-zinc-300 uppercase"
                  >
                    <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
                    <span>Scroll to explore</span>
                  </motion.div>
                </motion.div>
              )
            ) : (
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-xl"
              >
                <p className="text-xs font-medium tracking-[0.28em] text-zinc-300 uppercase">
                  {chapter.eyebrow}
                </p>
                <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
                  {chapter.title}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {chapter.subtitle}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
