import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon'
import SectionLink from './SectionLink'
import Wordmark from './Wordmark'

const LINKS = [
  { section: 'about', label: 'About' },
  { section: 'services', label: 'Services' },
  { section: 'work', label: 'Work' },
  { section: 'contact', label: 'Contact' },
]

export default function SiteNav() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuMounted, setMenuMounted] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (menuOpen) {
      setMenuMounted(true)
      return undefined
    }
    if (!menuMounted) return undefined
    const timeout = window.setTimeout(() => setMenuMounted(false), 440)
    return () => window.clearTimeout(timeout)
  }, [menuOpen, menuMounted])

  return (
    <>
      <header className="nav nav--site">
        <div className="wrap nav__inner">
          <Wordmark />
          <nav className="nav__links" aria-label="Main navigation">
            {LINKS.map((item) => (
              <SectionLink
                key={item.section}
                section={item.section}
                className={`nav__link${item.section === 'services' && pathname.startsWith('/services/') ? ' is-active' : ''}`}
                aria-current={item.section === 'services' && pathname.startsWith('/services/') ? 'page' : undefined}
              >
                {item.label}
              </SectionLink>
            ))}
          </nav>
          <div className="nav__actions">
            <SectionLink section="contact" className="btn btn--primary nav__cta" onClick={closeMenu}>
              Start a project
              <Icon name="arrowUpRight" size={16} />
            </SectionLink>
            <button
              type="button"
              className="nav__toggle"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="site-mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
            </button>
          </div>
        </div>
      </header>

      {menuMounted ? (
        <>
          <button
            type="button"
            className={`mobile-menu-backdrop${menuOpen ? ' is-open' : ''}`}
            aria-label="Close navigation menu"
            tabIndex={menuOpen ? 0 : -1}
            onClick={closeMenu}
          />
          <nav
            id="site-mobile-menu"
            className={`mobile-menu${menuOpen ? ' is-open' : ' is-closing'}`}
            aria-label="Mobile navigation"
            aria-hidden={!menuOpen}
            inert={!menuOpen}
          >
            <div className="wrap mobile-menu__inner">
              <div>
                {LINKS.map((item) => (
                  <SectionLink
                    key={item.section}
                    section={item.section}
                    className={`mobile-menu__link${item.section === 'services' && pathname.startsWith('/services/') ? ' is-active' : ''}`}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </SectionLink>
                ))}
              </div>
              <div className="mobile-menu__foot">
                <SectionLink section="contact" className="mobile-menu__cta" onClick={closeMenu}>
                  Start a project
                </SectionLink>
                <a href="tel:+917306421285" onClick={closeMenu}>+91 73064 21285</a>
              </div>
            </div>
          </nav>
        </>
      ) : null}
    </>
  )
}
