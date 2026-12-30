import { useEffect, useRef } from 'react'

const STRIPES = 10
// The wipe completes when the incoming text reaches the vertical center.
const FOCUS_SELECTOR = '.section-head, h1, h2'
// How far the upper stripes lag behind the lower ones. 0 = all together.
const STAGGER = 1

const clamp = (value) => Math.min(1, Math.max(0, value))

/**
 * children: the outgoing section. next: the incoming section.
 * color: must match the background of the incoming section.
 */
export default function BlindsTransition({
  id,
  children,
  next,
  background = 'var(--surface, #ffffff)',
  color = '#ffffff',
}) {
  const pinRef = useRef(null)
  const contentRef = useRef(null)
  const nextRef = useRef(null)
  const stripes = useRef([])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    const pin = pinRef.current
    const content = contentRef.current
    let frame = 0
    let disposed = false

    const update = () => {
      frame = 0
      if (disposed || !pin?.isConnected || !content?.isConnected) return
      const next = nextRef.current
      if (!next?.isConnected) return

      const vh = window.innerHeight
      // Pin once the bottom of the outgoing section reaches the screen bottom.
      pin.style.top = `${Math.min(0, vh - pin.offsetHeight)}px`

      const focus = next.querySelector(FOCUS_SELECTOR) || next
      const rect = focus.getBoundingClientRect()
      const focusCenter = rect.top + rect.height / 2
      const progress = clamp((vh - focusCenter) / (vh / 2))

      content.style.opacity = String(1 - progress)

      stripes.current.forEach((stripe, i) => {
        if (!stripe) return
        const lag = (1 - i / (STRIPES - 1)) * STAGGER
        const fill = clamp(progress * (1 + STAGGER) - lag)
        stripe.style.transform = `scaleY(${fill})`
      })
    }

    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const observer = new ResizeObserver(requestUpdate)
    observer.observe(pin)
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    update()

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [])

  return (
    <div id={id} className="blinds-transition relative">
      <div
        ref={pinRef}
        className="sticky overflow-hidden"
        style={{ backgroundColor: background }}
      >
        <div ref={contentRef}>{children}</div>

        {/* Stripes cover the pinned section. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {Array.from({ length: STRIPES }, (_, i) => (
            <div
              key={i}
              className="absolute inset-x-0"
              style={{
                top: `${(i * 100) / STRIPES}%`,
                height: `${100 / STRIPES}%`,
              }}
            >
              <div
                ref={(el) => {
                  stripes.current[i] = el
                }}
                className="absolute inset-x-0 bottom-0 h-[calc(100%+1px)] origin-bottom"
                style={{ backgroundColor: color, transform: 'scaleY(0)' }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Slides up over the pinned section. */}
      <div ref={nextRef} className="relative z-10">
        {next}
      </div>
    </div>
  )
}