import { useEffect } from 'react'
import PageMeta from '../components/PageMeta'
import Section from '../components/Section'
import Diagram360 from '../components/Diagram360'
import HighlightText from '../components/HighlightText'
import RevealText from '../components/RevealText'
import HytzHero from '../sections/HytzHero'
import AboutSection from '../sections/AboutSection'
import WorkSection from '../sections/WorkSection'
import ClientRingSection from '../sections/ClientRingSection'
import ContactSection from '../sections/ContactSection'
import { consumePendingSection, scrollToSection } from '../lib/sectionScroll'
import { pageMeta } from '../data/site'

export default function Home() {
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const section = consumePendingSection()
      if (section) scrollToSection(section)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return (
    <>
      <PageMeta {...pageMeta.home} />

      <div className="home-flow">
        <HytzHero />

        <AboutSection />

        <Section tone="dark" id="services">
          <div className="wrap split split--wide">
            <div className="split__left">
              <p className="eyebrow">
                <RevealText text="Services" />
              </p>
              <RevealText
                as="h2"
                className="h2 h2--inverse"
                text="The whole brand, in one system."
              />
              <HighlightText
                className="highlight-text--inverse"
                text="One team plans the whole brand, makes the content, runs the ads, builds the site and prints the hoarding."
                highlight={['one', 'team', 'whole', 'brand']}
              />
            </div>
            <div className="split__right">
              <Diagram360 />
            </div>
          </div>
        </Section>

        <WorkSection />
        <ClientRingSection />
      </div>

      <div id="contact" className="home-reveal">
        <ContactSection />
      </div>
    </>
  )
}
