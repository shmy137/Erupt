import { useEffect, useRef } from 'react'

// Text items are labelled pills; numbers are empty pills with a fixed width.
const ROWS = [
  [320, 140, 'Website', 'Campaign strategy', 320, 170],
  [240, 140, 310, 'Branding & identity', 400, 260],
  ['Community management', 220, 390, 340, 190, 'Performance marketing'],
  [ 'Social media strategy', 180 , 'Market and competitor analysis',330,"SEO & performance", 290],
  [260, 430, 'Graphic design',280, 230 , 'Copywriting'],
  ['Video editing', 300, 210, 360,  250,'Motion graphics'],
]

const AUTO_SPEED = 0.04 // px per millisecond
const SCROLL_SPEED = 0.5 // px moved per px scrolled

function Pill({ item }) {
  if (typeof item === 'number') {
    return (
      <span
        aria-hidden="true"
        className="h-14 shrink-0 rounded-full bg-[color-mix(in_srgb,var(--accent)_20%,var(--ink))] md:h-20"
        style={{ width: item }}
      />
    )
  }

  return (
    <span className="flex h-14 shrink-0 items-center gap-3 whitespace-nowrap rounded-full bg-[var(--accent)] px-7 text-base font-semibold text-[var(--paper)] md:h-20 md:gap-4 md:px-10 md:text-2xl">
      <span aria-hidden="true">+</span>
      {item}
    </span>
  )
}

/** mode: "scroll" moves with page scroll, "auto" moves continuously. */
export default function PillMarquee({ mode = 'auto' }) {
  const containerRef = useRef(null)
  const tracks = useRef([])
  const widths = useRef([])
  const frameRef = useRef(0)
  const visibleRef = useRef(false)
  const currentRef = useRef(undefined)
  const lastRef = useRef(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    const container = containerRef.current
    if (!container) return undefined

    const measure = () => {
      tracks.current.forEach((track, index) => {
        widths.current[index] = track?.firstElementChild?.offsetWidth || 0
      })
    }

    measure()

    const tick = (time) => {
      const delta = lastRef.current
        ? Math.min(64, time - lastRef.current)
        : 0
      lastRef.current = time

      if (mode === 'scroll') {
        const target = window.scrollY * SCROLL_SPEED
        currentRef.current =
          currentRef.current === undefined
            ? target
            : currentRef.current + (target - currentRef.current) * 0.08
      } else {
        currentRef.current = (currentRef.current || 0) + delta * AUTO_SPEED
      }

      const current = currentRef.current

      tracks.current.forEach((track, index) => {
        if (!track) return
        const setWidth = widths.current[index]
        if (!setWidth) return
        const x = (current + index * 140) % setWidth
        const shift = index % 2 === 0 ? -x : x - setWidth
        track.style.transform = `translate3d(${shift}px, 0, 0)`
      })

      frameRef.current = requestAnimationFrame(tick)
    }

    const stop = () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
        frameRef.current = 0
      }
    }

    const start = () => {
      if (frameRef.current || !visibleRef.current) return
      lastRef.current = 0
      frameRef.current = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting
        if (entry.isIntersecting) start()
        else stop()
      },
      { rootMargin: '120px' },
    )
    observer.observe(container)

    const resizeObserver = new ResizeObserver(measure)
    tracks.current.forEach((track) => {
      if (track?.firstElementChild) {
        resizeObserver.observe(track.firstElementChild)
      }
    })

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      observer.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [mode])

  return (
    <div
      ref={containerRef}
      className="flex w-full flex-col gap-6 overflow-hidden bg-[var(--ink)] py-12 md:gap-8 md:py-16 text-[var(--paper)]"
    >
      {ROWS.map((row, rowIndex) => (
        <div
          key={rowIndex}
          ref={(el) => {
            tracks.current[rowIndex] = el
          }}
          className="flex w-max will-change-transform"
        >
          {[0, 1, 2].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy > 0}
              className="flex shrink-0 gap-4 pr-4 md:gap-6 md:pr-6"
            >
              {row.map((item, i) => (
                <Pill key={i} item={item} />
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
