import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowLeft, Layers } from 'lucide-react'
import { StrokeLogo } from './StrokeLogo'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const TOTAL_FRAMES = 67
const EXTRACT_VIDEO_SRC = '/Drone_shot_extracting_floor_plan_15bcc8a7_1080p.mp4'

const EXTRACTABLE_FLOOR_IDS = new Set([
  'left-level-3',
  'left-level-4',
  'left-level-5',
  'left-level-6',
  'left-level-7',
  'left-level-8',
])

interface FloorZone {
  id: string
  building: 'Left Tower' | 'Right Wing'
  label: string
  zone: string
  description: string
  /** SVG polygon points in 1920x1080 coordinates traced to frame_000066.webp */
  points: string
}

const FLOORS: FloorZone[] = [
  // Left Tower (separated building)
  {
    id: 'left-level-8',
    building: 'Left Tower',
    label: 'Level 08 — Executive Penthouse',
    zone: 'Left Tower',
    description: 'Top-floor corner offices with panoramic skyline glazing.',
    points: '315,276 768,260 768,326 315,338',
  },
  {
    id: 'left-level-7',
    building: 'Left Tower',
    label: 'Level 07 — Corporate Suites',
    zone: 'Left Tower',
    description: 'Full-width open workspace shaded by vertical bronze fins.',
    points: '315,340 768,328 768,384 315,394',
  },
  {
    id: 'left-level-6',
    building: 'Left Tower',
    label: 'Level 06 — Studio Floor',
    zone: 'Left Tower',
    description: 'Flexible studio bays with deep recessed solar louvers.',
    points: '315,396 768,386 768,444 315,452',
  },
  {
    id: 'left-level-5',
    building: 'Left Tower',
    label: 'Level 05 — Business Suites',
    zone: 'Left Tower',
    description: 'Dedicated meeting and collaboration floor.',
    points: '315,454 768,446 768,502 315,508',
  },
  {
    id: 'left-level-4',
    building: 'Left Tower',
    label: 'Level 04 — Commercial Deck',
    zone: 'Left Tower',
    description: 'High-efficiency floor plate with natural daylighting.',
    points: '315,510 768,504 768,560 315,566',
  },
  {
    id: 'left-level-3',
    building: 'Left Tower',
    label: 'Level 03 — Mezzanine Offices',
    zone: 'Left Tower',
    description: 'Overlooks the double-height arrival atrium below.',
    points: '315,568 768,562 768,622 315,626',
  },
  {
    id: 'left-level-2',
    building: 'Left Tower',
    label: 'Level 02 — Double-Height Atrium',
    zone: 'Left Tower',
    description: 'Signature tall glazed gallery facing the main avenue.',
    points: '315,628 768,624 768,822 315,822',
  },
  {
    id: 'left-ground',
    building: 'Left Tower',
    label: 'Ground — Tower Lobby',
    zone: 'Left Tower',
    description: 'Main tower entrance, concierge desk, and retail frontage.',
    points: '315,836 768,836 768,954 315,954',
  },

  // Right Wing (separated building)
  {
    id: 'right-level-9',
    building: 'Right Wing',
    label: 'Level 09 — Sky Suites',
    zone: 'Right Wing',
    description: 'Top-level hospitality suites with landscaped planter terraces.',
    points: '895,354 1565,336 1565,396 895,410',
  },
  {
    id: 'right-level-8',
    building: 'Right Wing',
    label: 'Level 08 — Executive Rooms',
    zone: 'Right Wing',
    description: 'Private terraced suites framed by vertical bronze fins.',
    points: '895,412 1565,398 1565,456 895,468',
  },
  {
    id: 'right-level-7',
    building: 'Right Wing',
    label: 'Level 07 — Premier Rooms',
    zone: 'Right Wing',
    description: 'Daylit guest rooms with recessed balcony greenery.',
    points: '895,470 1565,458 1565,518 895,526',
  },
  {
    id: 'right-level-6',
    building: 'Right Wing',
    label: 'Level 06 — Deluxe Rooms',
    zone: 'Right Wing',
    description: 'Shaded louver facade balancing privacy and views.',
    points: '895,528 1565,520 1565,578 895,584',
  },
  {
    id: 'right-level-5',
    building: 'Right Wing',
    label: 'Level 05 — Garden Level',
    zone: 'Right Wing',
    description: 'Hospitality floor directly above the stone podium.',
    points: '895,586 1565,580 1565,640 895,644',
  },
  {
    id: 'right-level-4',
    building: 'Right Wing',
    label: 'Level 04 — Podium Sky Lounge',
    zone: 'Right Wing',
    description: 'Upper cantilevered glass lounge overlooking the boulevard.',
    points: '1260,684 1625,686 1625,746 1260,744',
  },
  {
    id: 'right-level-3',
    building: 'Right Wing',
    label: 'Level 03 — Corner Dining',
    zone: 'Right Wing',
    description: 'Glazed corner dining and private banquet lounge.',
    points: '1445,748 1625,748 1625,810 1445,810',
  },
  {
    id: 'right-level-2',
    building: 'Right Wing',
    label: 'Level 02 — Podium Gallery',
    zone: 'Right Wing',
    description: 'Lower cantilevered glass gallery and event space.',
    points: '1260,814 1625,814 1625,874 1260,874',
  },
  {
    id: 'right-ground',
    building: 'Right Wing',
    label: 'Ground — Hotel Reception',
    zone: 'Right Wing',
    description: 'Arrival court and hotel reception.',
    points: '1445,878 1625,878 1625,952 1445,952',
  },
]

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
  onExtractingChange?: (active: boolean) => void
}

export function DroneScrollShowcase({
  isReady = true,
  onLoadProgress,
  onLoadComplete,
  onExtractingChange,
}: DroneScrollShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const viewportRef = useRef({ width: 0, height: 0 })
  const imagesRef = useRef<HTMLImageElement[]>([])
  const currentFrameRef = useRef(-1)
  const isFinalFrameRef = useRef(false)
  const showIntroRef = useRef(true)

  const [showIntro, setShowIntro] = useState(true)
  const [hasFirstFrame, setHasFirstFrame] = useState(false)
  const [isFinalFrame, setIsFinalFrame] = useState(false)
  const [hoveredFloorId, setHoveredFloorId] = useState<string | null>(null)
  const [extractingFloor, setExtractingFloor] = useState<FloorZone | null>(null)

  useEffect(() => {
    onExtractingChange?.(extractingFloor !== null)
  }, [extractingFloor, onExtractingChange])

  // Priority-load key frames first to unlock UI fast, then stream remaining frames in background
  useEffect(() => {
    let isMounted = true
    const loadedImages: HTMLImageElement[] = new Array(TOTAL_FRAMES)
    imagesRef.current = loadedImages

    const prioritySet = new Set([0, 1, TOTAL_FRAMES - 1])
    const priorityIndices = Array.from(prioritySet)
    const backgroundIndices: number[] = []
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      if (!prioritySet.has(i) && i % 4 === 0) backgroundIndices.push(i)
    }
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      if (!prioritySet.has(i) && i % 4 !== 0) backgroundIndices.push(i)
    }

    let prioritySettled = 0
    let lastReportedPct = -1

    const loadSingleFrame = (index: number, isPriority: boolean) => {
      const img = new Image()
      img.decoding = 'async'
      if (index === 0 || index === TOTAL_FRAMES - 1) {
        img.fetchPriority = 'high'
      }
      img.src = getFramePath(index)

      const finish = () => {
        if (!isMounted) return
        if (index === 0) {
          setHasFirstFrame(true)
          const ctx = ctxRef.current
          const { width, height } = viewportRef.current
          if (ctx && width > 0 && height > 0) {
            currentFrameRef.current = 0
            drawCoverImage(ctx, img, width, height)
          }
        }
        if (isPriority) {
          prioritySettled += 1
          const pct = Math.round((prioritySettled / priorityIndices.length) * 100)
          if (pct !== lastReportedPct) {
            lastReportedPct = pct
            onLoadProgress?.(pct)
          }
          if (prioritySettled >= priorityIndices.length) {
            onLoadComplete?.()
            backgroundIndices.forEach((bgIdx) => loadSingleFrame(bgIdx, false))
          }
        }
      }

      img.onload = finish
      img.onerror = finish
      loadedImages[index] = img
    }

    priorityIndices.forEach((idx) => loadSingleFrame(idx, true))

    return () => {
      isMounted = false
    }
  }, [onLoadComplete, onLoadProgress])

  // Keep canvas crisp on resize without reading layout during scroll
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: false })
    ctxRef.current = ctx

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = window.innerWidth
      const height = window.innerHeight
      viewportRef.current = { width, height }

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const frameIdx = Math.max(0, currentFrameRef.current)
      const img = imagesRef.current[frameIdx]
      if (img) {
        drawCoverImage(ctx, img, width, height)
      }
    }

    syncCanvasSize()
    window.addEventListener('resize', syncCanvasSize)
    return () => window.removeEventListener('resize', syncCanvasSize)
  }, [])

  // GSAP ScrollTrigger scrub synced 1:1 with Lenis (scrub: true avoids double-inertia lag)
  useGSAP(
    () => {
      const container = containerRef.current
      if (!container) return

      const playhead = { frame: 0 }

      const findReadyFrame = (targetIndex: number): HTMLImageElement | null => {
        const imgs = imagesRef.current
        const direct = imgs[targetIndex]
        if (direct?.complete && direct.naturalWidth > 0) return direct
        for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
          const prev = imgs[targetIndex - offset]
          if (prev?.complete && prev.naturalWidth > 0) return prev
          const next = imgs[targetIndex + offset]
          if (next?.complete && next.naturalWidth > 0) return next
        }
        return null
      }

      const renderFrame = (frameIndex: number) => {
        const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameIndex)))
        if (clamped === currentFrameRef.current && imagesRef.current[clamped]?.complete) {
          return
        }
        const img = findReadyFrame(clamped)
        const ctx = ctxRef.current
        const { width, height } = viewportRef.current
        if (ctx && img && width > 0 && height > 0) {
          currentFrameRef.current = clamped
          drawCoverImage(ctx, img, width, height)
        }
      }

      gsap.to(playhead, {
        frame: TOTAL_FRAMES - 1,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            renderFrame(playhead.frame)

            const atFinal = self.progress >= 0.96
            if (atFinal !== isFinalFrameRef.current) {
              isFinalFrameRef.current = atFinal
              setIsFinalFrame(atFinal)
              if (!atFinal) {
                setHoveredFloorId(null)
              }
            }

            const shouldShowIntro = self.progress < 0.15
            if (shouldShowIntro !== showIntroRef.current) {
              showIntroRef.current = shouldShowIntro
              setShowIntro(shouldShowIntro)
            }
          },
        },
      })
    },
    { scope: containerRef },
  )

  const activeFloor = FLOORS.find((f) => f.id === hoveredFloorId) ?? null

  return (
    <section
      ref={containerRef}
      id="overview"
      aria-label="Navam aerial drone scroll sequence"
      className="relative h-[400vh] bg-zinc-950"
    >
      {/* Anchor marker */}
      <div id="elevation" className="pointer-events-none absolute top-[100vh] h-px w-full" />

      {/* Sticky full-viewport canvas */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          className="block h-full w-full object-cover"
        />

        {!hasFirstFrame && (
          <img
            src="/frames/frame_000000.webp"
            alt="Navam Building"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Subtle vignette for text legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-zinc-950/55" />

        {/* Interactive floor selection overlay on the final frame */}
        <AnimatePresence>
          {isFinalFrame && !extractingFloor && (
            <motion.div
              key="final-frame-floors"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 z-20"
            >
              <svg
                viewBox="0 0 1920 1080"
                preserveAspectRatio="xMidYMid slice"
                className="h-full w-full select-none"
              >
                <defs>
                  <filter id="floor-glow" x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <image
                  href="/frames/frame_000066.webp"
                  x="0"
                  y="0"
                  width="1920"
                  height="1080"
                />

                {FLOORS.map((floor) => {
                  const isHovered = hoveredFloorId === floor.id
                  const isExtractable = EXTRACTABLE_FLOOR_IDS.has(floor.id)

                  return (
                    <polygon
                      key={floor.id}
                      role={isExtractable ? 'button' : undefined}
                      tabIndex={0}
                      aria-label={`${floor.building} - ${floor.label}`}
                      points={floor.points}
                      fill="rgba(255, 255, 255, 0.001)"
                      stroke={isHovered ? '#A78BFA' : 'transparent'}
                      strokeWidth={isHovered ? 3.5 : 2.5}
                      strokeLinejoin="round"
                      filter={isHovered ? 'url(#floor-glow)' : undefined}
                      onClick={() => {
                        if (isExtractable) {
                          setExtractingFloor(floor)
                        }
                      }}
                      onKeyDown={(e) => {
                        if (isExtractable && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault()
                          setExtractingFloor(floor)
                        }
                      }}
                      onMouseEnter={() => setHoveredFloorId(floor.id)}
                      onMouseLeave={() =>
                        setHoveredFloorId((prev) => (prev === floor.id ? null : prev))
                      }
                      onFocus={() => setHoveredFloorId(floor.id)}
                      onBlur={() =>
                        setHoveredFloorId((prev) => (prev === floor.id ? null : prev))
                      }
                      className={`${isExtractable ? 'cursor-pointer' : 'cursor-default'} focus:outline-none`}
                      style={{ transition: 'stroke 180ms ease' }}
                    />
                  )
                })}
              </svg>

              {/* Bottom-center prompt matching Scroll to explore */}
              {!activeFloor && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="pointer-events-none absolute bottom-16 left-1/2 z-30 flex -translate-x-1/2 items-center justify-center gap-2 whitespace-nowrap text-xs tracking-[0.2em] text-zinc-300 uppercase sm:bottom-24"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Hover any floor to explore • Click Left Level 3–8 for plan</span>
                </motion.div>
              )}

              {/* Hovered floor heading & sub-heading (no box) */}
              <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-6 pb-16 sm:pb-24">
                <AnimatePresence mode="wait">
                  {activeFloor && (
                    <motion.div
                      key={activeFloor.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="max-w-xl"
                    >
                      <p className="text-xs font-medium tracking-[0.28em] text-violet-300 uppercase">
                        {activeFloor.zone}
                        {EXTRACTABLE_FLOOR_IDS.has(activeFloor.id)
                          ? ' — Click to view floor plan'
                          : ''}
                      </p>
                      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                        {activeFloor.label}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-300 sm:text-base">
                        {activeFloor.description}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Extracted floor plan video overlay for Left Tower Levels 3-8 */}
        <AnimatePresence>
          {extractingFloor && (
            <motion.div
              key={`extract-${extractingFloor.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 z-40 bg-zinc-950"
            >
              <video
                src={EXTRACT_VIDEO_SRC}
                autoPlay
                muted
                playsInline
                preload="auto"
                className="block h-full w-full object-cover"
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-transparent to-zinc-950/50" />

              {/* Back to building button */}
              <button
                type="button"
                onClick={() => setExtractingFloor(null)}
                className="absolute top-22 left-6 z-50 flex items-center gap-2 rounded-full border border-white/20 bg-zinc-950/75 px-4 py-2 text-xs font-medium tracking-[0.18em] text-white uppercase backdrop-blur-md transition-colors hover:bg-white hover:text-zinc-950"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to building</span>
              </button>

              {/* Selected floor heading & sub-heading */}
              <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-6 pb-16 sm:pb-24">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-xl"
                >
                  <p className="text-xs font-medium tracking-[0.28em] text-violet-300 uppercase">
                    {extractingFloor.zone} • Floor Plan Extraction
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                    {extractingFloor.label}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {extractingFloor.description}
                  </p>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Intro logo overlay */}
        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-6 pb-16 sm:pb-24">
          <AnimatePresence mode="wait">
            {showIntro && isReady && (
              <motion.div
                key="hero-prabhu-navam"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                <div className="pointer-events-auto mx-auto max-w-md sm:max-w-lg">
                  <StrokeLogo
                    src="/LOGO.svg"
                    strokeColor="#A78BFA"
                    strokeWidth={2.2}
                    drawDuration={1.6}
                    fillDelay={0.2}
                    stagger={0.03}
                    ease="power2.out"
                    hoverRedraw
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
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
