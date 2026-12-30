import { ScrollTrigger } from 'gsap/ScrollTrigger'

const HEADER_OFFSET = 96

let pendingSection = null
let navToken = 0

export function setPendingSection(section) {
  pendingSection = section
}

export function consumePendingSection() {
  const section = pendingSection
  pendingSection = null
  return section
}

export function hasPendingSection() {
  return pendingSection !== null
}

function nextFrame() {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))
  })
}

async function waitForLayout() {
  try {
    if (document.fonts?.ready) await document.fonts.ready
  } catch {
    // Font loading API unavailable — continue without it.
  }
  await nextFrame()
}

function applyScroll(top, smooth) {
  const root = document.documentElement

  if (smooth) {
    window.scrollTo({ top, left: 0, behavior: 'smooth' })
    return
  }

  // Global `html { scroll-behavior: smooth }` would also animate this call,
  // so force an instant jump by overriding it for the duration of the scroll.
  const previous = root.style.scrollBehavior
  root.style.scrollBehavior = 'auto'
  window.scrollTo({ top, left: 0 })
  root.style.scrollBehavior = previous
}

export function scrollToTop() {
  applyScroll(0, false)
}

function headerOffset() {
  const nav = document.querySelector('.nav')
  const height = nav?.getBoundingClientRect().height
  return height && Number.isFinite(height) ? Math.round(height) + 8 : HEADER_OFFSET
}

function measure(section, { refresh = true } = {}) {
  const target = document.getElementById(section)
  if (!target) return null

  if (refresh) ScrollTrigger.refresh()
  return Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset())
}

export async function scrollToSection(section, { smooth = true } = {}) {
  if (typeof window === 'undefined') return

  const token = ++navToken

  const target = document.getElementById(section)
  if (!target) return

  await waitForLayout()
  if (token !== navToken) return

  const top = measure(section)
  if (top === null) return

  applyScroll(top, smooth)

  // The pinned hero and lazy content can settle after the first measurement.
  // Re-measure once and correct only if we are still far from the target and
  // the user has not navigated elsewhere in the meantime.
  if (!smooth) return

  window.setTimeout(() => {
    if (token !== navToken) return
    const corrected = measure(section, { refresh: false })
    if (corrected === null) return
    if (Math.abs(window.scrollY - corrected) > 24) applyScroll(corrected, false)
  }, 650)
}

export async function scrollToSectionById(id, { smooth = true } = {}) {
  if (typeof window === 'undefined') return

  const token = ++navToken

  const target = document.getElementById(id)
  if (!target) return

  await waitForLayout()
  if (token !== navToken) return

  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset())
  applyScroll(top, smooth)
}
