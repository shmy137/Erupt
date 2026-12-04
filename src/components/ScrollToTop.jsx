import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { hasPendingSection, scrollToTop } from '../lib/sectionScroll'

export default function ScrollToTop() {
  const { pathname, key } = useLocation()

  useEffect(() => {
    // When a section navigation is in flight, Home owns the scroll position.
    if (hasPendingSection()) return
    scrollToTop()
  }, [pathname, key])

  return null
}
