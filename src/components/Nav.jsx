import { Link, useLocation } from 'react-router-dom'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Wordmark from './Wordmark'
import Button from './Button'
import Icon from './Icon'
import SectionLink from './SectionLink'
import { site } from '../data/site'

const sectionIds = site.nav.map((item) => item.section).filter(Boolean)

function useActiveSection(pathname) {
  const [observed, setObserved] = useState({ pathname: '', section: '' })
  const isHome = pathname === '/'
  const routeActive = pathname.startsWith('/services')
    ? 'services'
    : pathname.startsWith('/work')
      ? 'work'
      : ''

  useEffect(() => {
    if (!isHome) return undefined

    const visible = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        })
        const section = sectionIds.find((id) => visible.has(id)) || ''
        setObserved((current) =>
          current.pathname === pathname && current.section === section
            ? current
            : { pathname, section },
        )
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
    )

    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean)

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [isHome, pathname])

  if (!isHome) return routeActive
  return observed.pathname === pathname ? observed.section : ''
}

export default function Nav() {
  const [menuPath, setMenuPath] = useState(null)
  const [aboutReached, setAboutReached] = useState(false)
  const headerRef = useRef(null)
  const location = useLocation()
  const isHome = location.pathname === '/'
  const open = menuPath === location.pathname
  const active = useActiveSection(location.pathname)

  useLayoutEffect(() => {
    if (!isHome) return undefined

    const header = headerRef.current
    if (!header) return undefined

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      header.style.transition = 'none'
      header.style.pointerEvents = 'auto'
      gsap.fromTo(
        header,
        { yPercent: -100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.6,
          delay: 0.05,
          ease: 'power3.out',
        },
      )

      return () => {
        header.style.transition = ''
        header.style.pointerEvents = ''
      }
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      header.style.transition = 'none'
      header.style.pointerEvents = 'auto'
      gsap.set(header, { yPercent: 0, opacity: 1 })

      return () => {
        header.style.transition = ''
        header.style.pointerEvents = ''
      }
    })

    return () => mm.revert()
  }, [isHome])

  useEffect(() => {
    if (!isHome) return undefined

    const about = document.getElementById('about')
    if (!about) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => setAboutReached(entry.isIntersecting),
      { rootMargin: '0px 0px -60% 0px', threshold: 0 },
    )

    observer.observe(about)
    return () => observer.disconnect()
  }, [isHome])

  const toggleMenu = () => {
    setMenuPath((current) => (current === location.pathname ? null : location.pathname))
  }

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    return () => document.body.classList.remove('menu-open')
  }, [open])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuPath(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
    
      <header
        ref={headerRef}
        className={`nav${isHome ? ' nav--home' : ''}${isHome && aboutReached ? ' is-visible' : ''}`}
      >
        <div className="wrap nav__inner">
          <Wordmark />
          <nav className="nav__links" aria-label="Main">
            {site.nav.map((item) => {
              const isActive = active === (item.section || item.to?.replace('/', ''))
              const className = `nav__link${isActive ? ' is-active' : ''}`
              if (item.to) {
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={className}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                )
              }
              return (
                <SectionLink
                  key={item.section}
                  section={item.section}
                  className={className}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {item.label}
                </SectionLink>
              )
            })}
          </nav>
          <div className="nav__actions">
            <Button to={site.cta.to} variant="primary" size="sm">
              {site.cta.label}
            </Button>
            <button
              className="nav__toggle"
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={toggleMenu}
            >
              <Icon name={open ? 'close' : 'menu'} size={22} />
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div id="mobile-menu" className="mobile-menu">
          <div className="wrap mobile-menu__inner">
            <nav aria-label="Mobile">
              {site.nav.map((item, index) => {
                const content = (
                  <>
                    <span className="mobile-menu__num">0{index + 1}</span>
                    {item.label}
                  </>
                )
                if (item.to) {
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="mobile-menu__link"
                      onClick={() => setMenuPath(null)}
                    >
                      {content}
                    </Link>
                  )
                }
                return (
                  <SectionLink
                    key={item.section}
                    section={item.section}
                    className="mobile-menu__link"
                    onClick={() => setMenuPath(null)}
                  >
                    {content}
                  </SectionLink>
                )
              })}
            </nav>
            <div className="mobile-menu__foot">
              <Button
                to={site.cta.to}
                variant="inverse"
                icon="arrow"
                onClick={() => setMenuPath(null)}
              >
                {site.cta.label}
              </Button>
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <a href={site.phoneHref}>{site.phone}</a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
