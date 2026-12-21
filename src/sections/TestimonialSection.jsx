import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Section from '../components/Section'
import RevealText from '../components/RevealText'
import { testimonials } from '../data/testimonials'

gsap.registerPlugin(ScrollTrigger)

const TILT = [-2.4, 1.8, -1.5, 2.2]

export default function TestimonialSection() {
  const wallRef = useRef(null)

  useLayoutEffect(() => {
    const wall = wallRef.current
    if (!wall) return undefined

    const slots = gsap.utils.toArray(wall.querySelectorAll('.tst__slot'))

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      slots.forEach((slot, index) => {
        gsap.fromTo(
          slot,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            delay: index * 0.1,
            scrollTrigger: {
              trigger: slot,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(slots, { opacity: 1, y: 0 })
    })

    return () => mm.revert()
  }, [])

  return (
    <Section id="testimonials" className="tst">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <RevealText text="Client words" />
            </p>
            <RevealText as="h2" className="h2" text="In their own words." />
          </div>
          <RevealText
            as="p"
            className="section-head__note"
            text="Pinned up, unedited."
          />
        </div>

        <div className="tst__wall" ref={wallRef}>
          {testimonials.map((item, index) => (
            <div className="tst__slot" key={item.company}>
              <figure
                className="tst-note"
                style={{ '--tilt': `${TILT[index % TILT.length]}deg` }}
              >
                <blockquote className="tst-note__quote">
                  {item.quote}
                </blockquote>
                <figcaption className="tst-note__sign">
                  <span className="tst-note__name">{item.name}</span>
                  <span className="tst-note__meta">
                    {item.role}, {item.company}
                  </span>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
