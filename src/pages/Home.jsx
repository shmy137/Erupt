import { useEffect } from 'react'
import PageMeta from '../components/PageMeta'
import Section from '../components/Section'
import Diagram360 from '../components/Diagram360'
import HighlightText from '../components/HighlightText'
import RevealText from '../components/RevealText'
import ContactSection from '../components/ContactSection'
import EruptHero from '../sections/EruptHero'
import AboutSection from '../sections/AboutSection'
import WorkSection from '../sections/WorkSection'
import ClientRingSection from '../sections/ClientRingSection'
import TestimonialSection from '../sections/TestimonialSection'
import { consumePendingSection, scrollToSection, scrollToSectionById } from '../lib/sectionScroll'
import { pageMeta } from '../data/site'

export default function Home() {
  useEffect(() => {
    const section = consumePendingSection()
    if (section) scrollToSection(section, { smooth: false })

    if (window.location.hash === '#contact') {
      const frame = window.requestAnimationFrame(() => scrollToSectionById('contact', { smooth: false }))
      return () => window.cancelAnimationFrame(frame)
    }
    return undefined
  }, [])

  return (
    <>
      <PageMeta {...pageMeta.home} />

      <div className="home-flow">
        <EruptHero />

        <AboutSection />

        <Section tone="dark" id="services">
          <div className="wrap split split--wide">
            <div className="split__left">
              <p className="eyebrow">
                <RevealText text="The 360° system" />
              </p>
              <RevealText
                as="h2"
                className="h2 h2--inverse"
                text="Not services. A full-force brand machine."
              />
              <HighlightText
                className="highlight-text--inverse"
                text="Strategy, design, content, ads, web, and print, all moving as one. So people don't just see you. They remember you."
                highlight={['one', 'see', 'you', 'remember', 'you']}
              />
            </div>
            <div className="split__right">
              <Diagram360 />
            </div>
          </div>
        </Section>

        <WorkSection />
        <ClientRingSection />
        <TestimonialSection />
        <ContactSection />
      </div>
    </>
  )
}
