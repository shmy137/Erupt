import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Section from '../components/Section'
import RevealText from '../components/RevealText'
import PillMarquee from '../components/PillMarquee'
import ErrorBoundary from '../components/ErrorBoundary'
import { board, ownerCardAssets } from '../data/board'
import BlindsTransition from './BlindsTransition'

const Lanyard = lazy(() => import('../components/Lanyard'))

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

function useLanyardEnabled() {
  const [state, setState] = useState({ enabled: false, unmountOnExit: false })

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarse = window.matchMedia('(pointer: coarse)')
    const webgl = supportsWebGL()

    const update = () => {
      setState((current) => {
        const enabled = webgl && !reduced.matches
        // On touch devices keep only the cards near the viewport alive so we
        // never hold several WebGL contexts at once.
        const unmountOnExit = coarse.matches
        if (
          current.enabled === enabled &&
          current.unmountOnExit === unmountOnExit
        ) {
          return current
        }
        return { enabled, unmountOnExit }
      })
    }

    update()
    reduced.addEventListener('change', update)
    coarse.addEventListener('change', update)
    return () => {
      reduced.removeEventListener('change', update)
      coarse.removeEventListener('change', update)
    }
  }, [])

  return state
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

function OwnerLanyard({ person, index, enabled, unmountOnExit }) {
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
          window.clearTimeout(timer)
          timer = window.setTimeout(() => setReady(true), index * 120)
        } else if (unmountOnExit) {
          window.clearTimeout(timer)
          setReady(false)
        }
      },
      { rootMargin: '240px' },
    )

    observer.observe(node)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [index, enabled, unmountOnExit])

  return (
    <figure className="board-lanyard" ref={ref}>
      <div className="board-lanyard__stage">
        {enabled && ready ? (
          <ErrorBoundary fallback={<LanyardFallback person={person} />}>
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
          </ErrorBoundary>
        ) : (
          <LanyardFallback person={person} />
        )}
      </div>
    </figure>
  )
}

export default function AboutSection() {
  const { enabled: lanyardEnabled, unmountOnExit } = useLanyardEnabled()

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

              <div className="board-lanyard-grid">
                {board.map((person, index) => (
                  <OwnerLanyard
                    key={person.name}
                    person={person}
                    index={index}
                    enabled={lanyardEnabled}
                    unmountOnExit={unmountOnExit}
                  />
                ))}
              </div>
            </div>
          </Section>
        }
      >
        <Section>
          <PillMarquee />
        </Section>
      </BlindsTransition>
    </>
  )
}
