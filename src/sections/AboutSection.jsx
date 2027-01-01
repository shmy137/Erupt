import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Section from '../components/Section'
import RevealText from '../components/RevealText'
import PillMarquee from '../components/PillMarquee'
import { board } from '../data/board'
import { members } from '../data/members'
import BlindsTransition from './BlindsTransition'

gsap.registerPlugin(ScrollTrigger)

function MemberShape({ index }) {
  // Content creator — microphone
  if (index === 0) {
    return (
      <svg className="member__shape" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <rect x="36" y="6" width="28" height="52" rx="14" />
        <path
          d="M24 46a26 26 0 0 0 52 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <rect x="45" y="72" width="10" height="18" rx="5" />
        <rect x="30" y="88" width="40" height="10" rx="5" />
      </svg>
    )
  }
  // Graphic designer — pen-tool bezier with anchor points
  if (index === 1) {
    return (
      <svg className="member__shape" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <rect x="12" y="12" width="18" height="18" rx="4" />
        <rect x="70" y="70" width="18" height="18" rx="4" />
        <path
          d="M21 21C52 21 48 79 79 79"
          fill="none"
          stroke="currentColor"
          strokeWidth="11"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  // Digital marketer — megaphone
  if (index === 2) {
    return (
      <svg className="member__shape" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path d="M16 38h18l44-26v76L34 62H16a6 6 0 0 1-6-6V44a6 6 0 0 1 6-6Z" />
        <rect x="24" y="64" width="14" height="26" rx="7" />
      </svg>
    )
  }
  // Web developer — laptop with code on screen
  return (
    <svg
      className="member__shape"
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fillRule="evenodd"
        d="M16 14h68a8 8 0 0 1 8 8v42a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8Zm8 12h52v34H24V26Z"
      />
      <rect x="6" y="74" width="88" height="12" rx="6" />
      <path
        d="M40 36 31 44l9 8M60 36l9 8-9 8M54 33l-8 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MemberCard({ member, index }) {
  return (
    <article className="member">
      <div className="member__stage">
        <MemberShape index={index} />
        <img
          className="member__photo"
          src={member.image}
          alt=""
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      </div>
      <p className="member__name">{member.name}</p>
      <p className="member__role">{member.role}</p>
    </article>
  )
}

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
            {person.showDetails ? (
              <span className="board-lanyard__tag" aria-hidden="true">
                <span className="board-lanyard__name">{person.name}</span>
                <span className="board-lanyard__role">{person.role}</span>
              </span>
            ) : null}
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

              <div className="members">
                <h2 className="members__title">Members</h2>
                <div className="members__grid">
                  {members.map((member, index) => (
                    <MemberCard key={member.name} member={member} index={index} />
                  ))}
                </div>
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
