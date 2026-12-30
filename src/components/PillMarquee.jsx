import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Text items are labelled pills; numbers are spacer pills with a fixed width.
const ROWS = [
  [320, 140, 'Website', 'Campaign strategy', 320, 170],
  [240, 140, 310, 'Branding & identity', 400, 260],
  ['Community management', 220, 390, 340, 190, 'Performance marketing'],
  ['Social media strategy', 180, 'Market and competitor analysis', 330, 'SEO & performance', 290],
  [260, 430, 'Graphic design', 280, 230, 'Copywriting'],
  ['Video editing', 300, 210, 360, 250, 'Motion graphics'],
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

const normalize = (word) => word.toLowerCase().replace(/[^a-z0-9]/g, '')

/** mode: "scroll" moves with page scroll, "auto" moves continuously. */
export default function PillMarquee({
  mode = 'auto',
  eyebrow = '',
  heading = '',
  text = '',
  line = '',
  highlight = [],
}) {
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

  const lineRef = useRef(null)
  const wordRefs = useRef([])
  const words = line ? line.split(/\s+/).filter(Boolean) : []
  const highlightSet = new Set(highlight.map(normalize))

  useLayoutEffect(() => {
    const node = lineRef.current
    const elements = wordRefs.current.filter(Boolean)
    if (!node || !elements.length) return undefined

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        elements,
        { yPercent: 120, opacity: 0, rotate: 3 },
        {
          yPercent: 0,
          opacity: 1,
          rotate: 0,
          duration: 0.9,
          ease: 'power4.out',
          stagger: 0.06,
          scrollTrigger: {
            trigger: node,
            start: 'top 85%',
            once: true,
          },
        },
      )
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(elements, { clearProps: 'all' })
    })

    return () => mm.revert()
  }, [line])

  return (
    <div
      ref={containerRef}
      className="relative flex w-full flex-col gap-6 overflow-hidden bg-[var(--ink)] pb-28 pt-14 text-[var(--paper)] md:gap-8 md:pb-32 md:pt-16"
    >
      {line ? (
        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-8">
          <p
            ref={lineRef}
            className="about-statement max-w-[900px] text-[clamp(2rem,5.2vw,5rem)] font-extrabold leading-[1.08] tracking-[-0.05em] text-[var(--paper)] [text-wrap:balance]"
            aria-label={line}
          >
            {words.map((word, index) => {
              const isHighlight = highlightSet.has(normalize(word))
              return (
                <span
                  key={`${word}-${index}`}
                  className="mr-[0.28em] inline-block overflow-hidden align-top"
                >
                  <span
                    ref={(el) => {
                      wordRefs.current[index] = el
                    }}
                    className={`inline-block pb-[0.06em] ${
                      isHighlight
                        ? 'font-[family-name:var(--font-serif)] font-medium italic tracking-[-0.03em] text-[var(--accent-bright)]'
                        : ''
                    }`}
                  >
                    {word}
                  </span>
                </span>
              )
            })}
          </p>
        </div>
      ) : (eyebrow || heading || text) ? (
        <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col gap-3 px-6 sm:px-8">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          {heading ? (
            <h2 className="h2 h2--inverse max-w-[12ch]">{heading}</h2>
          ) : null}
          {text ? (
            <p className="max-w-[52ch] text-base leading-relaxed text-[color-mix(in_srgb,var(--paper)_72%,transparent)]">
              {text}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="relative z-0 mt-8 md:mt-10">
        <div className="origin-left -rotate-[4deg] scale-[1.04]">
          <div className="flex flex-col gap-5 md:gap-6">
            {ROWS.map((row, rowIndex) => (
              <div
                key={rowIndex}
                ref={(el) => {
                  tracks.current[rowIndex] = el
                }}
                className="flex w-max will-change-transform"
                style={{ marginLeft: rowIndex === 0 ? '-12vw' : rowIndex % 2 ? '-4vw' : '-8vw' }}
              >
                {[0, 1, 2].map((copy) => (
                  <div
                    key={copy}
                    aria-hidden={copy > 0}
                    className="flex shrink-0 gap-4 pr-4 md:gap-6 md:pr-6"
                  >
                    {row.map((item, i) => (
                      <Pill key={`${rowIndex}-${i}-${String(item)}`} item={item} />
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  )
}
