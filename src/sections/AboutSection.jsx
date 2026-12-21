import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Section from '../components/Section'
import RevealText from '../components/RevealText'
import PillMarquee from '../components/PillMarquee'
import { board } from '../data/board'
import BlindsTransition from './BlindsTransition'

gsap.registerPlugin(ScrollTrigger)

function OwnerCard({ person }) {
  return (
    <figure className="board-lanyard">
      <div className="board-lanyard__stage">
        <div className="board-lanyard__hanger">
          <span className="board-lanyard__strap" aria-hidden="true" />
          <div className="board-lanyard__card">
            <img
              className="board-lanyard__face"
              src={person.frontImage}
              alt=""
              width={300}
              height={380}
              loading="lazy"
              decoding="async"
              draggable="false"
            />
          </div>
        </div>
      </div>
      <figcaption className="sr-only">
        {person.name} — {person.role}
      </figcaption>
    </figure>
  )
}

export default function AboutSection() {
  const gridRef = useRef(null)

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return undefined

    const cards = gsap.utils.toArray(
      grid.querySelectorAll('.board-lanyard__hanger'),
    )

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: -30, rotate: index % 2 === 0 ? -6 : 6 },
          {
            opacity: 1,
            y: 0,
            rotate: 0,
            duration: 1.1,
            ease: 'elastic.out(1, 0.6)',
            delay: index * 0.08,
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(cards, { opacity: 1, y: 0, rotate: 0 })
    })

    return () => mm.revert()
  }, [])

  return (
    <>
      <BlindsTransition
        id="about"
        background="var(--ink)"
        color="var(--surface, #ffffff)"
        next={
          <Section tone="surface">
            <div className="wrap">
              <div className="section-head">
                <div>
                  <p className="eyebrow">
                    <RevealText text="The board" />
                  </p>
                  <RevealText
                    as="h2"
                    className="h2"
                    text="The people who own the outcome."
                  />
                </div>
                <RevealText
                  as="p"
                  className="section-head__note"
                  text="A small senior team, close to the work."
                />
              </div>

              <div className="board-lanyard-grid" ref={gridRef}>
                {board.map((person) => (
                  <OwnerCard key={person.name} person={person} />
                ))}
              </div>
            </div>
          </Section>
        }
      >
        <Section>
          <PillMarquee line="We make brands impossible to ignore." highlight={['impossible', 'to', 'ignore.']} /> 
        </Section>
      </BlindsTransition>
    </>
  )
}
