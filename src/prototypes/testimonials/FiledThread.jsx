import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Section from '../../components/Section'
import SectionHead from './SectionHead'
import { testimonials } from '../../data/testimonials'

gsap.registerPlugin(ScrollTrigger)

const num = (index) => String(index + 1).padStart(2, '0')

export default function FiledThread() {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const rows = gsap.utils.toArray(root.querySelectorAll('.ft__row'))
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      rows.forEach((row, index) => {
        const thread = row.querySelector('.ft__thread')
        const dot = row.querySelector('.ft__dot')
        const idx = row.querySelector('.ft__idx')
        const body = row.querySelector('.ft__body')

        const tl = gsap.timeline({
          delay: index * 0.08,
          scrollTrigger: { trigger: row, start: 'top 88%', once: true },
        })

        tl.fromTo(
          thread,
          { scaleY: 0 },
          { scaleY: 1, duration: 0.75, ease: 'power2.out' },
          0,
        )
          .fromTo(
            dot,
            { scale: 0 },
            { scale: 1, duration: 0.5, ease: 'back.out(2.4)' },
            0.18,
          )
          .fromTo(
            idx,
            { opacity: 0 },
            { opacity: 1, duration: 0.35, ease: 'power1.out' },
            0.3,
          )
          .fromTo(
            body,
            { opacity: 0, y: 22 },
            { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
            0.1,
          )
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(root.querySelectorAll('.ft__thread'), { scaleY: 1 })
      gsap.set(root.querySelectorAll('.ft__dot'), { scale: 1 })
      gsap.set(root.querySelectorAll('.ft__idx, .ft__body'), { opacity: 1, y: 0 })
    })

    return () => mm.revert()
  }, [])

  return (
    <Section id="testimonials" className="ft">
      <div className="wrap">
        <SectionHead />
        <ol className="ft__list">
          {testimonials.map((item, index) => (
            <li className="ft__row" key={item.company}>
              <span className="ft__thread" aria-hidden="true" />
              <div className="ft__rail" aria-hidden="true">
                <span className="ft__dot" />
                <span className="ft__idx mono">{num(index)}</span>
              </div>
              <div className="ft__body">
                <blockquote className="ft__quote">{item.quote}</blockquote>
                <p className="ft__by">
                  <span className="ft__name">{item.name}</span>
                  <span className="ft__role mono">
                    {item.role}, {item.company}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
