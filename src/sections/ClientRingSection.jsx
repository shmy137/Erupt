import { useEffect, useRef, useState } from 'react'
import { clients } from '../data/clients'
import { clamp, easeInOut, easeOut, lerp } from '../lib/math'

const cardClass =
  'absolute aspect-[5/3] w-[var(--tile-w)] cursor-default opacity-0 [margin-top:calc(var(--tile-w)*-0.3)] [margin-left:calc(var(--tile-w)/-2)] [transform-style:preserve-3d]'

const faceClass =
  'absolute inset-0 grid place-items-center rounded-[14px] border border-white/28 bg-[#0b0907] shadow-[0_0_0_1px_rgb(0_0_0/60%),0_18px_40px_rgb(0_0_0/55%)] [backface-visibility:hidden] transition-[border-color,box-shadow] duration-[250ms] ease-[var(--ease)] motion-reduce:transition-none'

const hoverClass =
  '[&>div]:border-[#b95620] [&>div]:shadow-[0_0_0_1px_#b95620,0_18px_40px_rgb(0_0_0/55%)]'

export default function ClientRingSection() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const ringRef = useRef(null)
  const countRef = useRef(null)
  const reducedMotion = useRef(false)
  const [hovered, setHovered] = useState(null)
  const [compact, setCompact] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 760px)').matches,
  )

  const shownClients = clients
  const hoveredClient = hovered === null ? null : shownClients[hovered]

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)')
    const update = (event) => setCompact(event.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const ring = ringRef.current
    const count = countRef.current
    if (!section || !stage || !ring) return undefined

    const cards = [...ring.querySelectorAll('.client-ring__card')]
    let metrics = null
    let geometry = null
    let angle = 0
    let velocity = 0
    let drag = null
    let frame = 0
    let visible = false
    let lastRender = 0
    let lastAngle = NaN
    let lastDrop = null
    let cardAngle = NaN
    let cardDrop = null
    let lastCount = null
    let sectionDrop = null
    let autoCount = 0
    let autoDrop = 0
    let userScrolled = false
    let startScrollY = window.scrollY
    let autoStarted = false

    const frameInterval = compact ? 1000 / 30 : 0

    const measureGeometry = () => {
      geometry = {
        top: section.getBoundingClientRect().top + window.scrollY,
        height: section.offsetHeight,
      }
    }

    const setup = () => {
      const width = stage.clientWidth
      const height = stage.clientHeight
      const isCompact = width < 760
      const rows = isCompact ? 3 : 2
      const perRow = Math.ceil(cards.length / rows)
      const tileWidth = Math.min(
        isCompact ? 220 : 340,
        Math.max(isCompact ? 132 : 140, width * (isCompact ? 0.42 : 0.2)),
      )
      const radius = (perRow * tileWidth * (isCompact ? 1.34 : 1.12)) / (2 * Math.PI)
      const perspective = radius * (isCompact ? 0.78 : 0.6)
      metrics = {
        height,
        rows,
        step: 360 / perRow,
        tileWidth,
        radius,
        perspective,
        far:
          (2 * radius * perspective) /
            Math.min(width * (isCompact ? 0.96 : 0.4), height * 0.95) -
          perspective,
        bump: perspective * (1 - 1 / (isCompact ? 1.06 : 1.3)),
      }
      section.style.setProperty('--tile-w', `${tileWidth}px`)
      stage.style.perspective = `${perspective}px`
      measureGeometry()
    }

    const draw = (time) => {
      if (!visible || !metrics || !geometry) {
        frame = 0
        return
      }

      if (frameInterval && !reducedMotion.current && time - lastRender < frameInterval) {
        frame = requestAnimationFrame(draw)
        return
      }
      lastRender = time

      const travel = geometry.height - window.innerHeight
      const raw = travel > 0 ? clamp((window.scrollY - geometry.top) / travel) : 0
      const delta = Math.min(0.1, (time - (draw.last || time)) / 1000)
      draw.last = time

      if (!userScrolled && Math.abs(window.scrollY - startScrollY) > 24) userScrolled = true

      if (autoStarted && !userScrolled) {
        if (autoCount < 1) autoCount = Math.min(1, autoCount + delta / 1.6)
        else if (autoDrop < 1) autoDrop = Math.min(1, autoDrop + delta / 1.1)
      }

      const countProgress = easeOut(clamp(Math.max(raw / 0.26, autoCount)))
      const drop = easeInOut(clamp(Math.max((raw - 0.3) / 0.32, autoDrop)))

      if (!reducedMotion.current) angle += (delta * 360 * Math.max(0.15, drop)) / 140
      if (Math.abs(velocity) > 0.01) {
        angle += velocity * delta
        velocity *= Math.exp(-delta * 2.6)
      }

      const dropKey = drop.toFixed(3)
      const depth = lerp(-metrics.far, -metrics.radius, drop)
      const tilt = lerp(-26, -4, drop)
      const baseRise = metrics.rows > 4 ? 0.11 : metrics.rows > 2 ? 0.075 : 0.06
      const rise = lerp(
        metrics.height * 0.1,
        metrics.height * baseRise - metrics.radius * Math.sin((4 * Math.PI) / 180),
        drop,
      )

      if (Math.abs(angle - lastAngle) > 0.01 || dropKey !== lastDrop) {
        ring.style.transform = `translate3d(0, ${rise}px, ${depth}px) rotateX(${tilt}deg) rotateY(${angle}deg)`
        lastAngle = angle
        lastDrop = dropKey
      }
      if (dropKey !== sectionDrop) {
        section.style.setProperty('--drop', dropKey)
        sectionDrop = dropKey
      }
      if (count) {
        const nextCount = String(Math.round(countProgress * 100)).padStart(3, '0')
        if (nextCount !== lastCount) {
          count.textContent = nextCount
          lastCount = nextCount
        }
      }

      if (Math.abs(angle - cardAngle) > 0.01 || dropKey !== cardDrop) {
        cards.forEach((card, index) => {
          const cardVisible = easeOut(clamp(countProgress * 1.9 - (index / cards.length) * 0.9))
          const row = Math.floor(index / metrics.rows)
          const column = (index % metrics.rows) - (metrics.rows - 1) / 2
          const baseAngle = row * metrics.step
          const offsetY =
            (1 - cardVisible) * metrics.height * 0.9 +
            column * metrics.tileWidth * 0.6 * 1.1
          const cosine = Math.cos(((baseAngle + angle) * Math.PI) / 180)
          const facing = (Math.acos(clamp(cosine, -1, 1)) * 180) / Math.PI / metrics.step
          const bump = Math.exp((facing / 0.55) * -0.5 * (facing / 0.55)) * drop
          card.style.transform = `rotateY(${baseAngle}deg) translateZ(${(metrics.radius + metrics.bump * bump).toFixed(1)}px) translateY(${offsetY}px) rotateX(${(1 - cardVisible) * -50}deg)`
          const opacity = cardVisible * (1 - clamp((0.16 - cosine) * 7) * drop)
          card.style.opacity = opacity.toFixed(3)
          card.style.pointerEvents = opacity > 0.35 ? 'auto' : 'none'
        })
        cardAngle = angle
        cardDrop = dropKey
      }

      frame = reducedMotion.current ? 0 : requestAnimationFrame(draw)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (!metrics) setup()
        if (visible) {
          measureGeometry()
          if (!autoStarted) {
            autoStarted = true
            startScrollY = window.scrollY
          }
        }
        if (visible && !frame && !reducedMotion.current) {
          draw.last = performance.now()
          lastRender = 0
          frame = requestAnimationFrame(draw)
        }
        if (visible && !frame && reducedMotion.current) draw(performance.now())
      },
      { threshold: 0 },
    )
    observer.observe(section)

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame)
        frame = 0
      } else if (visible && !frame && !reducedMotion.current) {
        draw.last = performance.now()
        lastRender = 0
        frame = requestAnimationFrame(draw)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    const onPointerDown = (event) => {
      if (!visible || !metrics || (event.pointerType === 'mouse' && event.button !== 0)) return
      drag = { id: event.pointerId, x: event.clientX, time: event.timeStamp }
      velocity = 0
      stage.style.cursor = 'grabbing'
    }
    const onPointerMove = (event) => {
      if (!drag || event.pointerId !== drag.id) return
      const distance = event.clientX - drag.x
      const change = (distance * 180) / Math.PI / (metrics.radius + metrics.bump * 0.5)
      angle += change
      velocity = clamp(change / (Math.max(1, event.timeStamp - drag.time) / 1000), -240, 240)
      drag.x = event.clientX
      drag.time = event.timeStamp
      if (reducedMotion.current) draw(performance.now())
    }
    const onPointerUp = (event) => {
      if (!drag || event.pointerId !== drag.id) return
      drag = null
      stage.style.cursor = ''
      if (reducedMotion.current) draw(performance.now())
    }
    const onResize = () => {
      metrics = null
      setup()
      if (reducedMotion.current) draw(performance.now())
    }

    stage.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    window.addEventListener('resize', onResize)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('resize', onResize)
      stage.style.cursor = ''
    }
  }, [compact])

  return (
    <section
      ref={sectionRef}
      id="clients"
      className="relative h-[340svh] bg-[var(--black)] p-0 text-[var(--paper)] max-[760px]:h-[250svh] motion-reduce:h-[160svh]"
      style={{ '--drop': 0, '--tile-w': '200px' }}
      aria-labelledby="client-wall-title"
    >
      <div
        ref={stageRef}
        className="sticky top-0 grid h-svh cursor-grab select-none place-items-center overflow-hidden bg-[radial-gradient(at_50%_55%,color-mix(in_srgb,var(--ink)_55%,var(--black))_0%,var(--black)_70%)] [perspective-origin:50%] [touch-action:pan-y_pinch-zoom]"
      >
        <header className="pointer-events-none absolute inset-x-0 top-[clamp(84px,12vh,130px)] z-3 opacity-[calc(1_-_var(--drop)*0.55)] [transform:translateY(calc(var(--drop)*-2vh))_scale(calc(1_-_var(--drop)*0.35))]">
          <h2
            id="client-wall-title"
            className="font-sans text-[clamp(40px,5vw,76px)] font-normal leading-none tracking-[-0.04em] text-center text-[var(--paper)]"
          >
            Our clients
          </h2>
        </header>
        <div ref={ringRef} className="absolute top-1/2 left-1/2 size-0 [transform-style:preserve-3d]" aria-hidden="true">
          {shownClients.map((client, index) => (
            <div
              className={`client-ring__card ${cardClass}${hovered === index ? ` ${hoverClass}` : ''}`}
              key={`${client.name}-${index}`}
              onPointerEnter={() => setHovered(index)}
              onPointerLeave={() => setHovered(null)}
            >
              <div className={faceClass}>
                <img
                  src={client.src}
                  alt=""
                  style={{ width: client.width }}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="block h-auto max-h-[70%] max-w-[82%] select-none object-contain"
                />
              </div>
              <div className={`${faceClass} [transform:rotateY(180deg)]`}>
                <img
                  src={client.src}
                  alt=""
                  style={{ width: client.width }}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="block h-auto max-h-[70%] max-w-[82%] select-none object-contain"
                />
              </div>
            </div>
          ))}
        </div>
        <p
          ref={countRef}
          className="absolute right-[clamp(16px,4vw,56px)] bottom-[clamp(16px,5vh,48px)] z-3 m-0 font-sans text-[clamp(44px,6vw,96px)] leading-none tabular-nums text-[var(--paper)] opacity-[calc(1_-_var(--drop)*3)] after:ml-[0.15em] after:align-[0.2em] after:text-[0.3em] after:content-['%']"
          aria-hidden="true"
        >
          000
        </p>
        <p
          className={`absolute inset-x-0 bottom-[clamp(20px,6vh,56px)] z-3 m-0 text-center text-[clamp(15px,1.2vw,19px)] font-semibold text-[var(--paper)] ${hoveredClient ? 'opacity-100' : 'opacity-[clamp(0,calc((var(--drop)_-_0.7)*4),1)]'}`}
          aria-hidden="true"
        >
          {hoveredClient ? (
            <>
              <span className="mr-2.5 inline-block rounded-full border border-[color-mix(in_srgb,var(--paper)_25%,transparent)] px-2.5 py-1 text-[0.72em] font-medium text-[color-mix(in_srgb,var(--paper)_70%,transparent)]">
                Client
              </span>{' '}
              {hoveredClient.name}
            </>
          ) : (
            <em className="font-medium text-[color-mix(in_srgb,var(--paper)_55%,transparent)] not-italic [@media(hover:none)]:text-[0px] [@media(hover:none)]:after:content-['Drag_to_turn_it,_tap_a_logo_to_see_who_it_is'] [@media(hover:none)]:after:text-[clamp(15px,1.2vw,19px)]">
              Drag to turn it, hover a logo to see who it is
            </em>
          )}
        </p>
      </div>
      <ul className="sr-only">
        {clients.map((client) => (
          <li key={client.name}>{client.name}</li>
        ))}
      </ul>
    </section>
  )
}
