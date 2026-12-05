import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface StrokeLogoProps {
  src?: string
  strokeColor?: string
  strokeWidth?: number
  drawDuration?: number
  fillDelay?: number
  stagger?: number
  ease?: string
  hoverRedraw?: boolean
  className?: string
}

export function StrokeLogo({
  src = '/LOGO.svg',
  strokeColor = '#A78BFA',
  strokeWidth = 2.2,
  drawDuration = 1.6,
  fillDelay = 0.2,
  stagger = 0.03,
  ease = 'power2.out',
  hoverRedraw = true,
  className = '',
}: StrokeLogoProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const strokeGroupRef = useRef<SVGGElement | null>(null)
  const fillGroupRef = useRef<SVGGElement | null>(null)
  const wipeRectRef = useRef<SVGRectElement | null>(null)

  const [svgData, setSvgData] = useState<{
    viewBox: string
    width: number
    height: number
    innerMarkup: string
  } | null>(null)

  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const wipeId = `stroke-logo-wipe-${baseId}`

  // Load and sanitize LOGO.svg
  useEffect(() => {
    let active = true
    fetch(src)
      .then((res) => res.text())
      .then((text) => {
        if (!active) return
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
        const svg = doc.querySelector('svg')
        if (!svg) return

        // Remove faint export-edge border artifacts (fill-opacity:0.05)
        svg.querySelectorAll('path').forEach((p) => {
          const styleAttr = p.getAttribute('style') || ''
          if (styleAttr.includes('fill-opacity:0.05')) {
            p.remove()
          }
        })

        const viewBox = svg.getAttribute('viewBox') || '0 0 1544 1092'
        const parts = viewBox.trim().split(/\s+/).map(Number)
        const vbWidth = parts[2] || 1544
        const vbHeight = parts[3] || 1092

        setSvgData({
          viewBox,
          width: vbWidth,
          height: vbHeight,
          innerMarkup: svg.innerHTML,
        })
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [src])

  useLayoutEffect(() => {
    const root = rootRef.current
    const strokeGroup = strokeGroupRef.current
    const fillGroup = fillGroupRef.current
    const wipe = wipeRectRef.current
    if (!root || !strokeGroup || !fillGroup || !wipe || !svgData) return undefined

    strokeGroup.innerHTML = svgData.innerMarkup
    fillGroup.innerHTML = svgData.innerMarkup

    const strokePaths = Array.from(strokeGroup.querySelectorAll('path'))
    if (!strokePaths.length) return undefined

    const lengths = strokePaths.map((p) => {
      let len = 0
      try {
        len = p.getTotalLength()
      } catch {
        len = 400
      }
      return Math.max(len, 1)
    })

    const fillDuration = Math.max(0.4, drawDuration * 0.5)

    const setStart = () => {
      gsap.killTweensOf([...strokePaths, wipe])
      strokePaths.forEach((p, idx) => {
        const len = lengths[idx]
        p.setAttribute('fill', 'none')
        p.setAttribute('stroke', strokeColor)
        p.setAttribute('stroke-width', String(strokeWidth))
        p.setAttribute('stroke-linejoin', 'round')
        p.setAttribute('stroke-linecap', 'round')
        p.removeAttribute('style')
        gsap.set(p, {
          strokeDasharray: len,
          strokeDashoffset: len,
          strokeOpacity: 1,
        })
      })
      gsap.set(wipe, { attr: { x: 0, y: 0, width: 0, height: svgData.height } })
    }

    const setEnd = () => {
      gsap.killTweensOf([...strokePaths, wipe])
      strokePaths.forEach((p, idx) => {
        const len = lengths[idx]
        p.setAttribute('fill', 'none')
        p.setAttribute('stroke', strokeColor)
        p.setAttribute('stroke-width', String(strokeWidth))
        p.removeAttribute('style')
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: 0, strokeOpacity: 1 })
      })
      gsap.set(wipe, {
        attr: { x: 0, y: 0, width: svgData.width, height: svgData.height },
      })
    }

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion) {
      setEnd()
      return () => gsap.killTweensOf([...strokePaths, wipe])
    }

    setStart()
    const tl = gsap.timeline({ defaults: { overwrite: 'auto' } })
    tl.to(
      strokePaths,
      {
        strokeDashoffset: 0,
        duration: drawDuration,
        ease,
        stagger,
      },
      0,
    ).to(
      wipe,
      {
        attr: { width: svgData.width },
        duration: fillDuration,
        ease: 'power2.inOut',
      },
      drawDuration + fillDelay,
    )

    let redraw: gsap.core.Timeline | null = null
    const handleHover = () => {
      if (!hoverRedraw || tl.progress() < 1 || redraw?.isActive()) return
      redraw?.kill()
      redraw = gsap
        .timeline()
        .to(strokePaths, { strokeOpacity: 0, duration: 0.2, ease: 'power1.out' })
        .add(() => {
          strokePaths.forEach((p, idx) => {
            gsap.set(p, { strokeDashoffset: lengths[idx], strokeOpacity: 1 })
          })
        })
        .to(strokePaths, {
          strokeDashoffset: 0,
          duration: drawDuration * 0.8,
          ease,
          stagger,
        })
    }

    if (hoverRedraw) {
      root.addEventListener('pointerenter', handleHover)
    }

    return () => {
      if (hoverRedraw) {
        root.removeEventListener('pointerenter', handleHover)
      }
      tl.kill()
      redraw?.kill()
      gsap.killTweensOf([...strokePaths, wipe])
    }
  }, [svgData, strokeColor, strokeWidth, drawDuration, fillDelay, stagger, ease, hoverRedraw])

  if (!svgData) {
    return <div className={`h-40 w-full ${className}`.trim()} />
  }

  return (
    <div
      ref={rootRef}
      className={`mx-auto w-full select-none ${className}`.trim()}
      role="img"
      aria-label="Prabhu Navam Logo"
    >
      <svg
        viewBox={svgData.viewBox}
        preserveAspectRatio="xMidYMid meet"
        className="mx-auto block h-auto w-full overflow-visible"
      >
        <defs>
          <clipPath id={wipeId} clipPathUnits="userSpaceOnUse">
            <rect
              ref={wipeRectRef}
              x={0}
              y={0}
              width={0}
              height={svgData.height}
            />
          </clipPath>
        </defs>

        <g ref={strokeGroupRef} />
        <g ref={fillGroupRef} clipPath={`url(#${wipeId})`} />
      </svg>
    </div>
  )
}
