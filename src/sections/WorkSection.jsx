import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Section from '../components/Section'
import Icon from '../components/Icon'
import { showcase } from '../data/showcase'
import './WorkSection.css'

const wrap = (n, total) => {
  const half = total / 2
  return ((((n + half) % total) + total) % total) - half
}

export default function WorkSection() {
  const [active, setActive] = useState(3)
  const sectionRef = useRef(null)
  const visibleRef = useRef(false)
  const hoverRef = useRef(false)
  const focusRef = useRef(false)
  const total = showcase.length

  useEffect(() => {
    const node = sectionRef.current
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting
      },
      { rootMargin: '80px' },
    )
    if (node) observer.observe(node)

    const timer = window.setInterval(() => {
      if (!visibleRef.current || document.hidden) return
      if (hoverRef.current || focusRef.current) return
      if (reducedMotion.matches) return
      setActive((a) => (a + 1) % total)
    }, 3000)

    return () => {
      observer.disconnect()
      window.clearInterval(timer)
    }
  }, [total])

  return (
    <Section
      id="work"
      ref={sectionRef}
      className="overflow-hidden bg-[var(--surface)]"
    >
      <div
        className="work-showcase mx-auto w-full max-w-[1200px] select-none px-6 text-[var(--ink)] sm:px-8"
        onPointerEnter={() => {
          hoverRef.current = true
        }}
        onPointerLeave={() => {
          hoverRef.current = false
        }}
        onFocusCapture={() => {
          focusRef.current = true
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            focusRef.current = false
          }
        }}
      >
        <div className="mb-2 flex items-end justify-between gap-6">
          <div>
            <h2 className="h2 max-w-[14ch]">Work that speaks for itself.</h2>
          </div>
          <div className="hidden gap-3 sm:flex">
            <button type="button" className="btn btn--ghost btn--icon" aria-label="Previous work" onClick={() => setActive((a) => (a - 1 + total) % total)}>
              <Icon name="arrow" size={16} className="rotate-180" />
            </button>
            <button type="button" className="btn btn--ghost btn--icon" aria-label="Next work" onClick={() => setActive((a) => (a + 1) % total)}>
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </div>

        <div className="work-stage">
          <div className="work-note work-note--right" aria-hidden="true">
            <span>Tap to explore</span>
            <svg width="70" height="50" viewBox="0 0 70 50" fill="none">
              <path d="M62 4C60 28 38 40 8 40M8 40l10-8M8 40l11 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <svg className="work-note work-note--left" width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <path d="M3 4l7 5M3 12l8 2M12 3l-1 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          {showcase.map((item, index) => {
            const offset = wrap(index - active, total)
            const abs = Math.abs(offset)
            const hidden = abs > 3.5
            const isCenter = offset === 0

            return (
              <article
                key={item.slug}
                role="button"
                tabIndex={hidden ? -1 : 0}
                aria-label={item.title}
                aria-hidden={hidden}
                onClick={() => setActive(index)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setActive(index)
                  }
                }}
                className="work-card"
                style={{
                  transform: `
                    translateX(${offset * 175}px)
                    translateZ(${Math.pow(abs, 1.6) * 55}px)
                    rotateY(${offset * -16}deg)
                  `,
                  opacity: hidden ? 0 : 1,
                  zIndex: 10 - Math.round(abs),
                  pointerEvents: hidden ? 'none' : 'auto',
                  background: item.image ? 'var(--ink)' : item.bg || 'var(--ink)',
                  color: item.image ? 'var(--paper)' : item.ink || 'var(--paper)',
                }}
              >
                <img
                  className="work-card__img"
                  src={item.image}
                  alt={item.imageAlt || item.title}
                  width={340}
                  height={580}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
                <div className="work-card__shade" />

                <div className="work-card__body">
                  <p className="work-card__num">
                    {item.number || String(index + 1).padStart(2, '0')}
                  </p>
                  <h3 className="work-card__title">{item.title}</h3>
                  <p className="work-card__text">{item.text}</p>
                  <Link
                    to={`/work/${item.slug}`}
                    onClick={(event) => event.stopPropagation()}
                    tabIndex={hidden || !isCenter ? -1 : 0}
                    className="work-card__link"
                  >
                    View case study
                    <Icon name="arrow" size={12} />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>

        <div className="mt-6 flex justify-center gap-3 sm:hidden">
          <button type="button" className="btn btn--ghost btn--icon" aria-label="Previous work" onClick={() => setActive((a) => (a - 1 + total) % total)}>
            <Icon name="arrow" size={16} className="rotate-180" />
          </button>
          <button type="button" className="btn btn--ghost btn--icon" aria-label="Next work" onClick={() => setActive((a) => (a + 1) % total)}>
            <Icon name="arrow" size={16} />
          </button>
        </div>
      </div>
    </Section>
  )
}
