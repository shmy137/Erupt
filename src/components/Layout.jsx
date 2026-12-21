import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Nav from './Nav'
import Footer from './Footer'
import ScrollToTop from './ScrollToTop'
import ErrorBoundary from './ErrorBoundary'

export default function Layout() {
  const location = useLocation()

  return (
    <>
      <ScrollToTop />
      <Nav />
      <main id="main" className="site-main">
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer minimal={location.pathname.startsWith('/services/')} />
    </>
  )
}
