import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Section from '../components/Section'
import RevealText from '../components/RevealText'
import PillMarquee from '../components/PillMarquee'
import { board, ownerCardAssets } from '../data/board'
import BlindsTransition from './BlindsTransition'

const Lanyard = lazy(() => import('../components/Lanyard'))

function useLanyardEnabled() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(
      '(min-width: 901px) and (prefers-reduced-motion: no-preference)',
    )
    const update = () => setEnabled(query.matches)

    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return enabled
}

function LanyardFallback({ person }) {
  return (
    <div
      className={`board-lanyard__fallback board-lanyard__fallback--${person.tone}`}
      aria-hidden="true"
    >
      {person.frontImage ? (
        <img
          className="board-lanyard__fallback-card"
          src={person.frontImage}
          alt=""
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      ) : (
        person.initials
      )}
    </div>
  )
}

function OwnerLanyard({ person, index, enabled }) {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!enabled) return undefined

    const node = ref.current
    if (!node) return undefined

    let timer
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          timer = window.setTimeout(() => setReady(true), index * 120)
        }
      },
      { rootMargin: '240px' },
    )

    observer.observe(node)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [index, enabled])

  return (
    <figure className="board-lanyard" ref={ref}>
      <div className="board-lanyard__stage">
        {enabled && ready ? (
          <Suspense fallback={<LanyardFallback person={person} />}>
            <Lanyard
              frontImage={person.frontImage}
              backImage={ownerCardAssets.backImage}
              strapImage={ownerCardAssets.strapImage}
              imageFit="cover"
              cardColor="#ffffff"
              finish="matte"
              cornerRadius={0.28}
              size={0.62}
              anchor="center"
              strapLength={0.48}
              strapWidth={0.5}
              metal="graphite"
              gravity={1}
              damping={0.9}
              elasticity={0.15}
              breeze={0}
              interactive={false}
              intro
            />
          </Suspense>
        ) : (
          <LanyardFallback person={person} />
        )}
      </div>
    </figure>
  )
}

export default function AboutSection() {
  const lanyardEnabled = useLanyardEnabled()

  return (
    <>
      <BlindsTransition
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

              <div className="board-lanyard-grid">
                {board.map((person, index) => (
                  <OwnerLanyard
                    key={person.name}
                    person={person}
                    index={index}
                    enabled={lanyardEnabled}
                  />
                ))}
              </div>
            </div>
          </Section>
        }
      >
        <Section id="about">
          <PillMarquee />
        </Section>
      </BlindsTransition>
    </>
  )
}
