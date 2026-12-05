import { AnimatePresence, motion } from 'framer-motion'

interface PreloaderProps {
  isLoading: boolean
  progress: number
}

const STAIR_COUNT = 5
const STAIRS = Array.from({ length: STAIR_COUNT }, (_, i) => i)

export function Preloader({ isLoading, progress }: PreloaderProps) {
  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)))

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="prabhu-double-stairs-preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 1,
            transition: { duration: 0.65 },
          }}
          className="pointer-events-auto fixed inset-0 z-[100] overflow-hidden"
        >
          {/* Top half stairs */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex h-1/2">
            {STAIRS.map((index) => (
              <motion.div
                key={`top-stair-${index}`}
                initial={{ y: 0 }}
                exit={{
                  y: '-100%',
                  transition: {
                    duration: 0.45,
                    delay: 0.04 + index * 0.04,
                    ease: [0.76, 0, 0.24, 1],
                  },
                }}
                className="h-full flex-1 bg-zinc-950 will-change-transform"
              />
            ))}
          </div>

          {/* Bottom half stairs */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-1/2">
            {STAIRS.map((index) => (
              <motion.div
                key={`bottom-stair-${index}`}
                initial={{ y: 0 }}
                exit={{
                  y: '100%',
                  transition: {
                    duration: 0.45,
                    delay: 0.04 + (STAIR_COUNT - 1 - index) * 0.04,
                    ease: [0.76, 0, 0.24, 1],
                  },
                }}
                className="h-full flex-1 bg-zinc-950 will-change-transform"
              />
            ))}
          </div>

          {/* Centered brand text & progress */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: -10,
              transition: { duration: 0.18, ease: 'easeIn' },
            }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center text-white"
          >
            <p className="text-3xl font-semibold tracking-[0.18em] text-white uppercase sm:text-5xl">
              Prabhu groups
            </p>

            <div className="mt-8 h-px w-48 overflow-hidden bg-white/15">
              <motion.div
                className="h-full bg-white"
                initial={{ width: '0%' }}
                animate={{ width: `${clampedProgress}%` }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              />
            </div>

            <span className="mt-3 font-mono text-xs tracking-[0.25em] text-zinc-400">
              {String(clampedProgress).padStart(3, '0')}%
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
