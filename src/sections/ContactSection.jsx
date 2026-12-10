import { Link } from 'react-router-dom'
import Section from '../components/Section'
import Icon from '../components/Icon'
import { site } from '../data/site'

export default function ContactSection() {
  return (
    <Section className="connect bg-[var(--paper)] text-[var(--ink)]">
      <div className="wrap connect__inner flex w-full flex-col items-center gap-8 py-[clamp(48px,6vw,72px)] text-center">
        <div className="connect__text">
          <h2 className="connect__title">
            Got an Interesting Project?
          </h2>
        </div>
        <Link to="/contact" className="connect__arrow mx-auto">
          <div className="connect__circle">
            <svg className="connect__ring" viewBox="0 0 160 160" aria-hidden="true">
              <defs>
                <path
                  id="connect-ring-path"
                  d="M 80,80 m -58,0 a 58,58 0 1,1 116,0 a 58,58 0 1,1 -116,0"
                />
              </defs>
              <text className="connect__ring-text">
                <textPath
                  href="#connect-ring-path"
                  startOffset="0"
                  textLength="364"
                  lengthAdjust="spacing"
                >
                  Let&rsquo;s talk — Let&rsquo;s talk — Let&rsquo;s talk —
                </textPath>
              </text>
            </svg>
            <Icon name="arrowUpRight" size={28} className="connect__arrow-icon" />
          </div>
        </Link>
        <div className="connect__pill">
          <a href={site.phoneHref} className="connect__pill__link">
            <Icon name="phone" size={16} /> Call now
          </a>
          <a href={`mailto:${site.email}`} className="connect__pill__link">
            <Icon name="mail" size={16} /> Mail us
          </a>
          <a
            href={site.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="connect__pill__link connect__pill__icon"
          >
            <Icon name="linkedin" size={18} />
          </a>
          <a
            href={site.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="connect__pill__link connect__pill__icon"
          >
            <Icon name="instagram" size={18} />
          </a>
        </div>
      </div>
    </Section>
  )
}
