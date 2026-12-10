import { Fragment, useLayoutEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { buildTimeline } from '../lib/revealTimeline'

gsap.registerPlugin(ScrollTrigger)

const normalize = (word) => word.toLowerCase().replace(/[^a-z0-9]/g, '')

const DIM = 'rgba(255, 255, 255, 0.2)'
const LIT = 'rgba(255, 255, 255, 0.92)'
const ACCENT_DIM = 'rgba(224, 138, 79, 0.32)'
const ACCENT_LIT = '#e08a4f'
const OFFSET = ['start 0.9', 'end 0.72']

function scrollRange([start, end]) {
  const startMatch = /^start\s+([\d.]+)$/.exec(start)
  const endMatch = /^end\s+([\d.]+)$/.exec(end)

  return {
    start: startMatch ? `top ${Number(startMatch[1]) * 100}%` : 'top 90%',
    end: endMatch ? `bottom ${Number(endMatch[1]) * 100}%` : 'bottom 72%',
  }
}

export default function HighlightText({ text, highlight = [], className = '' }) {
  const ref = useRef(null)
  const wordRefs = useRef([])
  const words = useMemo(() => buildTimeline(text), [text])
  const highlightSet = useMemo(
    () => new Set(highlight.map(normalize)),
    [highlight],
  )

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const elements = wordRefs.current.filter(Boolean)
    if (!elements.length) return undefined

    const range = scrollRange(OFFSET)
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      node.classList.remove('is-lit')

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: node,
          start: range.start,
          end: range.end,
          scrub: true,
        },
      })

      words.forEach((entry, index) => {
        const accent = highlightSet.has(normalize(entry.word))
        timeline.fromTo(
          elements[index],
          { color: accent ? ACCENT_DIM : DIM },
          {
            color: accent ? ACCENT_LIT : LIT,
            ease: 'none',
            duration: entry.end - entry.start,
          },
          entry.start,
        )
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      node.classList.add('is-lit')
      gsap.set(elements, { clearProps: 'color' })

      return () => {
        node.classList.remove('is-lit')
      }
    })

    return () => mm.revert()
  }, [highlightSet, words])

  return (
    <p ref={ref} className={`highlight-text${className ? ` ${className}` : ''}`}>
      {words.map((entry, index) => {
        const accent = highlightSet.has(normalize(entry.word))
        return (
          <Fragment key={`${entry.word}-${index}`}>
            <span
              className={`highlight-word${accent ? ' highlight-word--accent' : ''}`}
              ref={(element) => {
                wordRefs.current[index] = element
              }}
            >
              {entry.word}
            </span>
            {index < words.length - 1 ? ' ' : null}
          </Fragment>
        )
      })}
    </p>
  )
}
