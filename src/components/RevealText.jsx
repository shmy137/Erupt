import { Fragment, useLayoutEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { buildTimeline } from '../lib/revealTimeline'

gsap.registerPlugin(ScrollTrigger)

const Y_FROM = 16
const DEFAULT_OFFSET = ['start 0.92', 'end 0.78']

function scrollRange([start, end]) {
  const startMatch = /^start\s+([\d.]+)$/.exec(start)
  const endMatch = /^end\s+([\d.]+)$/.exec(end)

  return {
    start: startMatch ? `top ${Number(startMatch[1]) * 100}%` : 'top 92%',
    end: endMatch ? `bottom ${Number(endMatch[1]) * 100}%` : 'bottom 78%',
  }
}

export default function RevealText({
  as: Tag = 'span',
  text,
  className = '',
  offset = DEFAULT_OFFSET,
}) {
  const ref = useRef(null)
  const wordRefs = useRef([])
  const words = useMemo(() => buildTimeline(text), [text])

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const elements = wordRefs.current.filter(Boolean)
    if (!elements.length) return undefined

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const range = scrollRange(offset)
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: node,
          start: range.start,
          end: range.end,
          scrub: true,
        },
      })

      words.forEach((entry, index) => {
        timeline.fromTo(
          elements[index],
          { opacity: 0, y: Y_FROM },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            duration: entry.end - entry.start,
          },
          entry.start,
        )
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(elements, { opacity: 1, y: 0 })
    })

    return () => mm.revert()
  }, [offset, words])

  return (
    <Tag ref={ref} className={`reveal-text${className ? ` ${className}` : ''}`}>
      {words.map((entry, index) => (
        <Fragment key={`${entry.word}-${index}`}>
          <span
            className="reveal-word"
            ref={(element) => {
              wordRefs.current[index] = element
            }}
          >
            {entry.word}
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}
