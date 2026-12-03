import { useEffect, useRef, useState } from 'react'
import { clients } from '../data/clients'
import { clamp, easeInOut, easeOut, lerp } from '../lib/math'

const cardClass =
  'absolute aspect-[5/3] w-[var(--tile-w)] cursor-default opacity-0 [margin-top:calc(var(--tile-w)*-0.3)] [margin-left:calc(var(--tile-w)/-2)] [transform-style:preserve-3d]'

const faceClass =
  'absolute inset-0 grid place-items-center rounded-[14px] border border-white/28 bg-[#0b0907] shadow-[0_0_0_1px_rgb(0_0_0/60%),0_18px_40px_rgb(0_0_0/55%)] [backface-visibility:hidden] transition-[border-color,box-shadow] duration-[250ms] ease-[var(--ease)] motion-reduce:transition-none'

const hoverClass =
  '[&>div]:border-[#c47034] [&>div]:shadow-[0_0_0_1px_#c47034,0_18px_40px_rgb(0_0_0/55%)]'

export default function ClientRingSection() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const ringRef = useRef(null)
  const countRef = useRef(null)
  const reducedMotion = useRef(false)
  const [hovered, setHovered] = useState(null)

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const ring = ringRef.current
    const count = countRef.current
    if (!section || !stage || !ring) return undefined

    const cards = [...ring.querySelectorAll('.client-ring__card')]
    let metrics = null
    let angle = 0
    let velocity = 0
    let drag = null
    let frame = 0
    let visible = false

    const setup = () => {
      const width = stage.clientWidth
      const height = stage.clientHeight
      const compact = width < 760
      const rows = compact ? 4 : 2
      const perRow = Math.ceil(cards.length / rows)
      const tileWidth = Math.min(340, Math.max(140, width * (compact ? 0.5 : 0.2)))
      const radius = (perRow * tileWidth * 1.12) / (2 * Math.PI)
      const perspective = radius * 0.6
      metrics = {
        height,
        rows,
        step: 360 / perRow,
        tileWidth,
        radius,
        perspective,
        far:
          (2 * radius * perspective) /
            Math.min(width * (compact ? 0.8 : 0.4), height * 0.95) -
          perspective,
        bump: perspective * (1 - 1 / (compact ? 1.06 : 1.3)),
      }
      section.style.setProperty('--tile-w', `${tileWidth}px`)
      stage.style.perspective = `${perspective}px`
    }

    const draw = (time) => {
      if (!visible || !metrics) {
        frame = 0
        return
      }

      const rect = section.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      const raw = travel > 0 ? clamp(-rect.top / travel) : 0
      const countProgress = easeOut(clamp(raw / 0.26))
      const drop = easeInOut(clamp((raw - 0.3) / 0.32))
      const delta = Math.min(0.1, (time - (draw.last || time)) / 1000)
      draw.last = time

      if (!reducedMotion.current) angle += (delta * 360 * Math.max(0.15, drop)) / 140
      if (Math.abs(velocity) > 0.01) {
        angle += velocity * delta
        velocity *= Math.exp(-delta * 2.6)
      }

      const depth = lerp(-metrics.far, -metrics.radius, drop)
      const tilt = lerp(-26, -4, drop)
      const rise = lerp(
        metrics.height * 0.1,
        metrics.height * (metrics.rows > 2 ? 0.075 : 0.06) -
          metrics.radius * Math.sin((4 * Math.PI) / 180),
        drop,
      )
      ring.style.transform = `translate3d(0, ${rise}px, ${depth}px) rotateX(${tilt}deg) rotateY(${angle}deg)`
      section.style.setProperty('--drop', drop.toFixed(3))
      if (count) count.textContent = String(Math.round(countProgress * 100)).padStart(3, '0')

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

      frame = reducedMotion.current ? 0 : requestAnimationFrame(draw)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (!metrics) setup()
        if (visible && !frame && !reducedMotion.current) {
          draw.last = performance.now()
          frame = requestAnimationFrame(draw)
        }
        if (visible && !frame && reducedMotion.current) draw(performance.now())
      },
      { threshold: 0 },
    )
    observer.observe(section)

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
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('resize', onResize)
      stage.style.cursor = ''
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="clients"
      className="relative h-[340vh] bg-black p-0 text-white max-[760px]:h-[250vh] motion-reduce:h-[160vh]"
      style={{ '--drop': 0, '--tile-w': '200px' }}
      aria-labelledby="client-wall-title"
    >
      <div
        ref={stageRef}
        className="sticky top-0 grid h-screen cursor-grab select-none place-items-center overflow-hidden bg-[radial-gradient(at_50%_55%,#15110d_0%,#000_70%)] [perspective-origin:50%] [touch-action:pan-y_pinch-zoom]"
      >
        <header className="pointer-events-none absolute inset-x-0 top-[clamp(84px,12vh,130px)] z-3 opacity-[calc(1_-_var(--drop)*0.55)] [transform:translateY(calc(var(--drop)*-2vh))_scale(calc(1_-_var(--drop)*0.35))]">
          <p className="eyebrow justify-center text-center text-white/60">Clients</p>
          <h2
            id="client-wall-title"
            className="mt-2 font-sans text-[clamp(40px,5vw,76px)] font-normal leading-none tracking-[-0.04em] text-center text-white"
          >
            Our clients
          </h2>
        </header>
        <div ref={ringRef} className="absolute top-1/2 left-1/2 size-0 [transform-style:preserve-3d]" aria-hidden="true">
          {clients.map((client) => (
            <div
              className={`client-ring__card ${cardClass}${hovered === client.name ? ` ${hoverClass}` : ''}`}
              key={client.name}
              onPointerEnter={() => setHovered(client.name)}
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
                  className="block h-auto max-w-full select-none"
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
                  className="block h-auto max-w-full select-none"
                />
              </div>
            </div>
          ))}
        </div>
        <p
          ref={countRef}
          className="absolute right-[clamp(16px,4vw,56px)] bottom-[clamp(16px,5vh,48px)] z-3 m-0 font-sans text-[clamp(44px,6vw,96px)] leading-none tabular-nums text-white opacity-[calc(1_-_var(--drop)*3)] after:ml-[0.15em] after:align-[0.2em] after:text-[0.3em] after:content-['%']"
          aria-hidden="true"
        >
          000
        </p>
        <p
          className={`absolute inset-x-0 bottom-[clamp(20px,6vh,56px)] z-3 m-0 text-center text-[clamp(15px,1.2vw,19px)] font-semibold text-white ${hovered ? 'opacity-100' : 'opacity-[clamp(0,calc((var(--drop)_-_0.7)*4),1)]'}`}
          aria-hidden="true"
        >
          {hovered ? (
            <>
              <span className="mr-2.5 inline-block rounded-full border border-white/25 px-2.5 py-1 text-[0.72em] font-semibold tracking-[0.12em] uppercase text-white/70">
                Client
              </span>{' '}
              {hovered}
            </>
          ) : (
            <em className="font-medium text-white/55 not-italic [@media(hover:none)]:text-0 [@media(hover:none)]:after:content-['Drag_to_turn_it,_tap_a_logo_to_see_who_it_is'] [@media(hover:none)]:after:text-[clamp(15px,1.2vw,19px)]">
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
