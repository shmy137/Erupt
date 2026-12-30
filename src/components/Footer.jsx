import { Link } from 'react-router-dom'
import Icon from './Icon'
import { site } from '../data/site'
import Wordmark from "./Wordmark"

const FOOTER_SOCIALS = [
  { key: 'instagram', label: 'Instagram', icon: 'instagram', href: site.socials.instagram },
  { key: 'linkedin', label: 'LinkedIn', icon: 'linkedin', href: site.socials.linkedin },
  { key: 'behance', label: 'Behance', icon: 'behance', href: site.socials.behance },
  { key: 'dribbble', label: 'Dribbble', icon: 'dribbble', href: site.socials.dribbble },
]

const FOOTER_SERVICE_COLUMNS = [
  {
    title: 'Creative',
    links: [
      { label: 'Branding & Creative Design', to: '/services/branding' },
      { label: 'Video Production & Photography', to: '/services/video' },
      { label: 'Printing & Advertising', to: '/services/print' },
    ],
  },
  {
    title: 'Digital',
    links: [
      { label: 'Digital Marketing & Social Media', to: '/services/digital' },
      { label: 'Performance Marketing', to: '/services/performance' },
      { label: 'Website & Digital Solutions', to: '/services/web' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Startup Support & Business Setup', to: '/services/startup' },
      
    ],
  },
]

export default function Footer({ minimal = false, hideLead = false }) {
  if (minimal) {
    return (
      <footer className="footer footer--minimal" id="contact">
        <div className="wrap footer__bottom">
          <span>© {new Date().getFullYear()} {site.fullName}</span>
          <span>{site.location}</span>
        </div>
      </footer>
    )
  }

  return (
    <footer className="footer" id="footer">
      {hideLead ? null : (
        <div className="wrap footer__lead">
          <h2 className="footer__title">
            Let&rsquo;s make your brand
            <em> impossible to ignore.</em>
          </h2>
          <Link to="/#contact" className="footer__cta">
            Start a project
            <Icon name="arrowUpRight" size={18} />
          </Link>
        </div>
      )}

      <div className="wrap footer__sitemap">
        <div className="footer__brand">
          <Wordmark inverse />
          <p className="footer__blurb">
            ERUPT is a 360° creative and digital marketing group in Kannur, Kerala — one team
            for branding, content, campaigns, film, print and the web.
          </p>
           <a href={site.phoneHref} className="footer__contact">
            <Icon name="phone" size={16} aria-hidden="true" />
            {site.phone}
          </a>
          <div className="footer__socials">
            <a
              href={site.socials.instagram}
              className="footer__social"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
            >
              <Icon name="instagram" size={18} />
            </a>
            <a
              href={site.socials.facebook}
              className="footer__social"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
            >
              <Icon name="facebook" size={18} />
            </a>
            <a
              href={site.socials.linkedin}
              className="footer__social"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <Icon name="linkedin" size={18} />
            </a>
            <a
              href={site.whatsapp}
              className="footer__social"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
            >
              <Icon name="whatsapp" size={20} />
            </a>
              
           
          </div>
        </div>

        <nav className="footer__cols" aria-label="Services">
          {FOOTER_SERVICE_COLUMNS.map((column) => (
            <div className="footer__col" key={column.title}>
              <p className="footer__col-title">{column.title}</p>
              <ul className="footer__links">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link className="footer__link" to={link.to}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

     

      <div className="footer__stage" aria-hidden="true">
        <span className="footer__word">ERUPT</span>
        <svg
          className="footer__ridge"
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 240 L0 214 L160 188 L340 216 L520 182 L720 214 L920 184 L1120 216 L1300 190 L1440 210 L1440 240 Z"
            className="footer__ridge-fill"
          />
          <path
            d="M0 214 L160 188 L340 216 L520 182 L720 214 L920 184 L1120 216 L1300 190 L1440 210"
            className="footer__ridge-line"
          />
        </svg>
      </div>

      <div className="wrap footer__bottom">
        <span>© {new Date().getFullYear()} {site.fullName}</span>
        <span>{site.location}</span>
      </div>
    </footer>
  )
}
