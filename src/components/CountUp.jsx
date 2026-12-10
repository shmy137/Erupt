import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const DURATION = 1.6

function parseValue(value) {
  const match = String(value).match(/^(\d+)(.*)$/)
  if (!match) return { target: 0, suffix: String(value) }
  return { target: Number(match[1]), suffix: match[2] }
}

export default function CountUp({ value, className = '' }) {
  const ref = useRef(null)
  const { target, suffix } = parseValue(value)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const counter = { value: 0 }
      gsap.to(counter, {
        value: target,
        duration: DURATION,
        ease: 'power3.out',
        onUpdate: () => {
          node.textContent = `${Math.round(counter.value)}${suffix}`
        },
        scrollTrigger: {
          trigger: node,
          start: 'top 80%',
          once: true,
        },
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      node.textContent = `${target}${suffix}`
    })

    return () => mm.revert()
  }, [suffix, target])

  return (
    <span ref={ref} className={className} aria-label={String(value)}>
      0{suffix}
    </span>
  )
}
