import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Section from '../../components/Section'
import SectionHead from './SectionHead'
import { testimonials } from '../../data/testimonials'

gsap.registerPlugin(ScrollTrigger)

const num = (index) => String(index + 1).padStart(2, '0')

export default function RubberStamp() {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const rows = gsap.utils.toArray(root.querySelectorAll('.rs__row'))
    const labels = root.querySelector('.rs__labels')
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (labels) {
        gsap.fromTo(
          labels,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.5,
            ease: 'power1.out',
            scrollTrigger: { trigger: labels, start: 'top 90%', once: true },
          },
        )
      }

      rows.forEach((row, index) => {
        gsap.fromTo(
          row,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
            delay: index * 0.07,
            scrollTrigger: { trigger: row, start: 'top 90%', once: true },
          },
        )
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set([labels, ...rows].filter(Boolean), { opacity: 1, y: 0 })
    })

    return () => mm.revert()
  }, [])

  return (
    <Section id="testimonials" className="rs">
      <div className="wrap">
        <SectionHead />
        <div className="rs__labels mono" aria-hidden="true">
          <span>No.</span>
          <span>Statement</span>
          <span>Client</span>
          <span />
        </div>
        <ol className="rs__list">
          {testimonials.map((item, index) => (
            <li className="rs__row" key={item.company} tabIndex={0}>
              <span className="rs__idx mono">{num(index)}</span>
              <blockquote className="rs__quote">{item.quote}</blockquote>
              <div className="rs__by">
                <span className="rs__name">{item.name}</span>
                <span className="rs__role mono">{item.role}</span>
              </div>
              <div className="rs__stamp-cell">
                <div className="rs__stamp" aria-hidden="true">
                  <span className="rs__stamp-inner">
                    <span className="rs__stamp-co">{item.company}</span>
                    <span className="rs__stamp-tag">Approved</span>
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
