import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Icon from './Icon'
import { services } from '../data/services'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const byId = Object.fromEntries(services.map((service) => [service.id, service]))

const cells = [
  { type: 'service', service: byId.branding },
  { type: 'service', service: byId.digital },
  { type: 'service', service: byId.video },
  { type: 'service', service: byId.startup },
  { type: 'center' },
  { type: 'service', service: byId.web },
  { type: 'service', service: byId.print },
  { type: 'service', service: byId.performance },
  { type: 'note' },
]

export default function Diagram360() {
  const hubRef = useRef(null)

  // Reveal the service boxes on arrival, then give each clickable box a second
  // gentle pop after the reveal has finished. The follow-up never changes
  // opacity, so the boxes stay visible throughout.
  useGSAP(
    () => {
      const hub = hubRef.current
      if (!hub) return undefined

      const grid = hub.querySelector('.hub__grid')
      const links = gsap.utils.toArray('.hub__cell--link', hub)
      const rings = links.map((el) => el.querySelector('.hub__pulse'))
      const arrows = links.map((el) => el.querySelector('.hub__cue-arrow'))
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const resetInline = () => {
          gsap.set(links, {
            clearProps: 'opacity,transform,transitionProperty',
          })
          gsap.set([...rings, ...arrows].filter(Boolean), {
            clearProps: 'opacity,transform',
          })
        }

        // Suspend CSS transform transition while GSAP drives the spring pop,
        // otherwise CSS easing fights every animation frame.
        gsap.set(links, {
          transitionProperty: 'background-color, border-color, color',
        })

        const tl = gsap.timeline({
          onInterrupt: resetInline,
          scrollTrigger: {
            trigger: grid,
            start: 'top 84%',
            once: true,
          },
        })

        links.forEach((link, i) => {
          const at = i * 0.28

          tl.fromTo(
            link,
            { opacity: 0, scale: 0.78, y: 18 },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.52,
              ease: 'back.out(2.1)',
            },
            at,
          )

          if (rings[i]) {
            tl.fromTo(
              rings[i],
              { opacity: 0 },
              {
                opacity: 0.9,
                duration: 0.12,
                ease: 'power1.out',
                immediateRender: false,
              },
              at + 0.12,
            ).to(
              rings[i],
              { opacity: 0, duration: 0.32, ease: 'power1.inOut' },
              at + 0.24,
            )
          }

          if (arrows[i]) {
            tl.fromTo(
              arrows[i],
              { x: 0, y: 0 },
              {
                x: 3,
                y: -3,
                duration: 0.16,
                ease: 'power2.out',
                immediateRender: false,
              },
              at + 0.12,
            ).to(
              arrows[i],
              { x: 0, y: 0, duration: 0.26, ease: 'power2.inOut' },
              at + 0.28,
            )
          }
        })

        // Pause after the entrance animation, then keep popping each visible
        // box in reading order without fading or hiding it.
        const popTl = gsap.timeline({ repeat: -1, repeatDelay: 0.65 })
        links.forEach((link) => {
          popTl.to(
            link,
            { scale: 1.07, y: -6, duration: 0.16, ease: 'back.out(2)' },
          ).to(link, {
            scale: 1,
            y: 0,
            duration: 0.16,
            ease: 'power2.out',
          })
        })
        tl.add(popTl, '+=0.5')

        return resetInline
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set([...links, ...rings, ...arrows].filter(Boolean), {
          clearProps: 'opacity,transform,transitionProperty',
        })
      })

      return () => mm.revert()
    },
    { scope: hubRef },
  )

  return (
    <div className="hub" ref={hubRef}>
      <div className="hub__grid">
        {cells.map((cell, index) => {
          if (cell.type === 'center') {
            return (
              <div className="hub__cell hub__center" key={`cell-${index}`}>
                <span className="hub__center-mark">ERUPT</span>
                <span className="hub__center-sub">360°</span>
              </div>
            )
          }

          if (cell.type === 'note') {
            return (
              <div className="hub__cell hub__cell--note" key={`cell-${index}`}>
                <Icon name="check" size={20} />
                <span className="hub__label">One team, one plan</span>
              </div>
            )
          }

          const { service } = cell
          return (
            <Link
              className="hub__cell hub__cell--link"
              to={`/services/${service.id}`}
              key={service.id}
              aria-label={`${service.title} — view service details`}
            >
              <span className="hub__pulse" aria-hidden="true" />
              <span className="hub__top">
                <span className="hub__num">{service.number}</span>
                <span className="hub__cue" aria-hidden="true">
                  <span className="hub__cue-text">Details</span>
                  <Icon
                    name="arrowUpRight"
                    size={13}
                    className="hub__cue-arrow"
                  />
                </span>
              </span>
              <Icon name={service.icon} size={20} />
              <span className="hub__label">{service.title}</span>
            </Link>
          )
        })}
      </div>
      <p className="hub__caption">
        Select a service box to open its full details.
      </p>
    </div>
  )
}
