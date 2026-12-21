import { Link } from 'react-router-dom'
import Icon from './Icon'
import { site } from '../data/site'

export default function Footer({ minimal = false }) {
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
    <footer className="footer" id="contact">
      <div className="wrap footer__lead">
        <h2 className="footer__title">
          Let&rsquo;s make your brand
          <em> impossible to ignore.</em>
        </h2>
        <Link to="/contact" className="footer__cta">
          Start a project
          <Icon name="arrowUpRight" size={18} />
        </Link>
      </div>

      <div className="wrap footer__row">
        <div className="footer__contacts">
          <a href={`mailto:${site.email}`} className="footer__contact">
            {site.email}
          </a>
          <a href={site.phoneHref} className="footer__contact">
            {site.phone}
          </a>
        </div>
        <div className="footer__socials">
          <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer" className="footer__social" aria-label="LinkedIn">
            <Icon name="linkedin" size={17} />
          </a>
          <a href={site.socials.instagram} target="_blank" rel="noopener noreferrer" className="footer__social" aria-label="Instagram">
            <Icon name="instagram" size={17} />
          </a>
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="footer__social" aria-label="WhatsApp">
            <Icon name="whatsapp" size={17} />
          </a>
        </div>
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
