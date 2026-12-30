import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Footer from './Footer'
import SiteNav from './SiteNav'
import ScrollToTop from './ScrollToTop'
import ErrorBoundary from './ErrorBoundary'

export default function Layout() {
  const location = useLocation()
  const isContact = location.pathname === '/contact'
  const isServiceDetail = location.pathname.startsWith('/services/')

  useEffect(() => {
    let resizeTimer
    let refreshFrame

    const refresh = () => {
      window.clearTimeout(resizeTimer)
      if (refreshFrame) window.cancelAnimationFrame(refreshFrame)
      refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    }

    const handleResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(refresh, 180)
    }
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    const handlePageShow = () => refresh()

    window.addEventListener('resize', handleResize)
    window.addEventListener('pageshow', handlePageShow)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.clearTimeout(resizeTimer)
      if (refreshFrame) window.cancelAnimationFrame(refreshFrame)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pageshow', handlePageShow)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <>
      <ScrollToTop />
      {isServiceDetail ? <SiteNav /> : null}
      <main id="main" className="site-main">
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      {isContact ? null : <Footer minimal={isServiceDetail} hideLead={location.pathname === '/'} />}
    </>
  )
}
