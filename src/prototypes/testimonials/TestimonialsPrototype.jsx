import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './prototype.css'
import SignedLedger from './SignedLedger'
import FiledThread from './FiledThread'
import RubberStamp from './RubberStamp'

const VARIANTS = [
  { name: 'Signed ledger', Component: SignedLedger },
  { name: 'Filed thread', Component: FiledThread },
  { name: 'Rubber stamp', Component: RubberStamp },
]

function readParam() {
  const value = parseInt(new URLSearchParams(window.location.search).get('v'), 10)
  return value >= 1 && value <= VARIANTS.length ? value - 1 : 0
}

export default function TestimonialsPrototype() {
  const [index, setIndex] = useState(readParam)
  const [nonce, setNonce] = useState(0)
  const pickerRef = useRef(null)
  const highlightRef = useRef(null)
  const buttonsRef = useRef(null)

  const moveHighlight = useCallback(() => {
    const buttons = buttonsRef.current
    const highlight = highlightRef.current
    if (!buttons || !highlight) return
    const active = buttons.querySelectorAll('.proto-picker-item:not(.proto-picker-replay)')
    const el = active[index]
    if (!el) return
    highlight.style.width = `${el.offsetWidth}px`
    highlight.style.transform = `translateX(${el.offsetLeft}px)`
  }, [index])

  useLayoutEffect(() => {
    moveHighlight()
  }, [moveHighlight])

  useEffect(() => {
    const onResize = () => moveHighlight()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [moveHighlight])

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        pickerRef.current?.setAttribute('data-ready', '')
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const select = useCallback((next) => {
    if (next < 0 || next >= VARIANTS.length) return
    setIndex(next)
    setNonce((value) => value + 1)
    const url = new URL(window.location)
    url.searchParams.set('v', String(next + 1))
    window.history.replaceState(null, '', url)
  }, [])

  const replay = useCallback(() => setNonce((value) => value + 1), [])

  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || event.target?.isContentEditable) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const num = parseInt(event.key, 10)
      if (num >= 1 && num <= VARIANTS.length) select(num - 1)
      else if (event.key === 'ArrowRight') select((index + 1) % VARIANTS.length)
      else if (event.key === 'ArrowLeft') select((index - 1 + VARIANTS.length) % VARIANTS.length)
      else if (event.key === 'r' || event.key === 'R') replay()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [index, select, replay])

  const { Component } = VARIANTS[index]

  return (
    <>
      <div className="proto-stage" key={`${index}-${nonce}`}>
        <div className="proto-context proto-context--top" aria-hidden="true">
          <p>Drag to turn it, hover a logo to see who it is</p>
        </div>

        <Component />

        <div className="proto-context proto-context--bottom" aria-hidden="true" />
      </div>

      <nav className="proto-picker" ref={pickerRef} aria-label="Prototype variants">
        <span className="proto-picker-highlight" ref={highlightRef} aria-hidden="true" />
        <span ref={buttonsRef} style={{ display: 'contents' }}>
          {VARIANTS.map((variant, i) => (
            <button
              key={variant.name}
              type="button"
              className="proto-picker-item"
              data-active={i === index ? '' : undefined}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => select(i)}
            >
              {variant.name}
            </button>
          ))}
        </span>
        <span className="proto-picker-divider" aria-hidden="true" />
        <button
          type="button"
          className="proto-picker-item proto-picker-replay"
          aria-label="Replay animation (R)"
          onClick={replay}
        >
          ↻
        </button>
      </nav>
    </>
  )
}
