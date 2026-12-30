import { Link, useLocation } from 'react-router-dom'
import Wordmark from './Wordmark'
import SectionLink from './SectionLink'
import Icon from './Icon'

export default function MinimalNav() {
  const { pathname } = useLocation()
  const onServices = pathname.startsWith('/services')
  const onContact = pathname === '/contact'

  return (
    <header className="nav nav--minimal">
      <div className="nav__inner nav--minimal__inner">
        <Wordmark />

        <nav className="nav--minimal__links" aria-label="Quick navigation">
          <SectionLink
            section="services"
            className={`nav__link nav--minimal__link${onServices ? ' is-active' : ''}`}
            aria-current={onServices ? 'page' : undefined}
          >
            Services
          </SectionLink>
          <SectionLink
            section="work"
            className="nav__link nav--minimal__link"
          >
            Work
          </SectionLink>
          <Link
            to="/contact"
            className={`nav__link nav--minimal__link${onContact ? ' is-active' : ''}`}
            aria-current={onContact ? 'page' : undefined}
          >
            Contact
          </Link>
        </nav>

        <Link to="/contact" className="nav--minimal__cta">
          <span>Start a project</span>
          <span className="nav--minimal__cta-dot" aria-hidden="true">
            <Icon name="arrowUpRight" size={16} />
          </span>
        </Link>
      </div>
    </header>
  )
}
