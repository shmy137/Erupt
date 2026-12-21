import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Section from '../../components/Section'
import SectionHead from './SectionHead'
import { testimonials } from '../../data/testimonials'

gsap.registerPlugin(ScrollTrigger)

const num = (index) => String(index + 1).padStart(2, '0')

export default function SignedLedger() {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const rows = gsap.utils.toArray(root.querySelectorAll('.sg__row'))
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      rows.forEach((row, index) => {
        const head = row.querySelectorAll('.sg__idx, .sg__quote')
        const name = row.querySelector('.sg__name')
        const stroke = row.querySelector('.sg__stroke-path')
        const meta = row.querySelector('.sg__meta')

        const tl = gsap.timeline({
          delay: index * 0.06,
          scrollTrigger: { trigger: row, start: 'top 88%', once: true },
        })

        tl.fromTo(
          head,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07 },
          0,
        )
          .fromTo(
            name,
            { clipPath: 'inset(0 102% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'power2.out' },
            0.34,
          )
          .fromTo(
            stroke,
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' },
            0.52,
          )
          .fromTo(
            meta,
            { opacity: 0 },
            { opacity: 1, duration: 0.4, ease: 'power1.out' },
            0.6,
          )
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(root.querySelectorAll('.sg__idx, .sg__quote, .sg__meta'), {
        opacity: 1,
        y: 0,
      })
      gsap.set(root.querySelectorAll('.sg__name'), { clipPath: 'none' })
      gsap.set(root.querySelectorAll('.sg__stroke-path'), { strokeDashoffset: 0 })
    })

    return () => mm.revert()
  }, [])

  return (
    <Section id="testimonials" className="sg">
      <div className="wrap">
        <SectionHead />
        <ol className="sg__list">
          {testimonials.map((item, index) => (
            <li className="sg__row" key={item.company}>
              <span className="sg__idx mono">{num(index)}</span>
              <blockquote className="sg__quote">{item.quote}</blockquote>
              <div className="sg__sign">
                <span className="sg__name">{item.name}</span>
                <svg
                  className="sg__stroke"
                  viewBox="0 0 170 10"
                  fill="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    className="sg__stroke-path"
                    pathLength="1"
                    strokeDasharray="1"
                    d="M3 6.6C25 3.2 46 8 68 5.3 90 2.7 110 7.6 132 4.9 146 3.3 156 5.8 167 4.3"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="sg__meta">
                  {item.role}, {item.company}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
