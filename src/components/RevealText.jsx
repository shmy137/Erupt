import { Fragment, useLayoutEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function RevealText({ as: Tag = 'span', text, className = '' }) {
  const ref = useRef(null)
  const wordRefs = useRef([])
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text])

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const elements = wordRefs.current.filter(Boolean)
    if (!elements.length) return undefined

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const stagger = Math.min(0.07, 0.9 / Math.max(elements.length - 1, 1))

      gsap.fromTo(
        elements,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'expo.out',
          stagger,
          scrollTrigger: {
            trigger: node,
            start: 'top 88%',
            end: 'bottom top',
            toggleActions: 'play reset play reset',
          },
        },
      )
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(elements, { opacity: 1, y: 0 })
    })

    return () => mm.revert()
  }, [text, words])

  return (
    <Tag ref={ref} className={`reveal-text${className ? ` ${className}` : ''}`}>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span
            className="reveal-word"
            ref={(element) => {
              wordRefs.current[index] = element
            }}
          >
            {word}
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}
