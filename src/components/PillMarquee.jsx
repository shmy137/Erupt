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
  const tracks = useRef([])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    let frame
    let current

    const tick = (time) => {
      const target = mode === 'scroll' ? window.scrollY * SCROLL_SPEED : time * AUTO_SPEED

      current =
        mode === 'scroll' && current !== undefined
          ? current + (target - current) * 0.08
          : target

      tracks.current.forEach((track, i) => {
        if (!track) return
        const setWidth = track.firstElementChild?.offsetWidth
        if (!setWidth) return
        const x = (current + i * 140) % setWidth
        const shift = i % 2 === 0 ? -x : x - setWidth
        track.style.transform = `translate3d(${shift}px, 0, 0)`
      })

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [mode])

  return (
    <div className="flex w-full flex-col gap-6 overflow-hidden bg-[var(--ink)] py-12 md:gap-8 md:py-16 text-[var(--paper)]">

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
