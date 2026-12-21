import { Link, useParams } from "react-router-dom";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PageMeta from "../components/PageMeta";
import Section from "../components/Section";
import Button from "../components/Button";
import Icon from "../components/Icon";
import SectionLink from "../components/SectionLink";
import RevealText from "../components/RevealText";
import NotFound from "./NotFound";
import { services } from "../data/services";
import { process } from "../data/process";

const pad = (value) => String(value).padStart(2, "0");

gsap.registerPlugin(ScrollTrigger);

export default function ServiceDetail() {
  const { id } = useParams();
  const chartRef = useRef(null);
  const index = services.findIndex((item) => item.id === id);

  useLayoutEffect(() => {
    const node = chartRef.current;
    if (!node) return undefined;

    const bars = node.querySelectorAll(".step-chart__bar");
    if (!bars.length) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      "(prefers-reduced-motion: no-preference) and (min-width: 901px)",
      () => {
        gsap.fromTo(
          bars,
          { clipPath: "inset(100% 0 0 0)" },
          {
            clipPath: "inset(0% 0 0 0)",
            duration: 1,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: node,
              start: "top 80%",
              toggleActions: "play reset play reset",
            },
          },
        );
      },
    );

    mm.add(
      "(prefers-reduced-motion: no-preference) and (max-width: 900px)",
      () => {
        gsap.fromTo(
          bars,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 1,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: node,
              start: "top 80%",
              toggleActions: "play reset play reset",
            },
          },
        );
      },
    );

    return () => mm.revert();
  }, []);

  if (index === -1) return <NotFound />;

  const service = services[index];
  const related = services.filter((item) => item.id !== service.id);
  const prev = services[(index - 1 + services.length) % services.length];
  const next = services[(index + 1) % services.length];

  return (
    <>
      <PageMeta
        title={`${service.title} — ERUPT`}
        description={service.description}
      />

      <section className="service-hero">
        <div className="wrap service-hero__inner">
          <div className="service-hero__text">
            <SectionLink
              className="text-link service-hero__back"
              section="services"
            >
              <Icon name="arrow" size={16} /> All service lines
            </SectionLink>
            <p className="eyebrow">Service line · {service.number}</p>
            <h1 className="h1">{service.title}</h1>
            <p className="lead">{service.description}</p>
            <div className="hero__actions">
              <Button to="/contact" variant="primary" icon="arrow">
                Start a project
              </Button>
            </div>
          </div>
          <div className="service-hero__mark" aria-hidden="true">
            <span className="service-hero__num">{service.number}</span>
            <span className="service-hero__of mono">of 07</span>
          </div>
        </div>
      </section>

      <Section>
        <div className="wrap sd-overview">
          <div className="sd-overview__intro">
            <p className="eyebrow">The scope</p>
            <RevealText
              as="h2"
              className="h2"
              text="What this line delivers."
            />
            <RevealText as="p" className="lead" text={service.short} />
            <RevealText
              as="p"
              className="body"
              text="Every engagement is scoped to the brand. We start with the problem, agree the deliverables and keep strategy, design and production in one room."
            />
            <Button to="/contact" variant="ghost" size="sm" icon="arrow">
              Start a project
            </Button>
          </div>

          <div className="sd-ledger">
            <div className="sd-ledger__head">
              <p className="eyebrow">Deliverables</p>
              <span className="mono sd-ledger__count">
                {pad(service.items.length)} items
              </span>
            </div>
            <ul className="sd-ledger__list">
              {service.items.map((item, itemIndex) => (
                <li className="sd-ledger__row" key={item}>
                  <span className="sd-ledger__num mono">
                    {pad(itemIndex + 1)}
                  </span>
                  <Icon name="check" size={15} />
                  <span className="sd-ledger__text">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <nav className="sd-nav" aria-label="Service lines">
          <div className="wrap sd-nav__inner">
            <Link className="sd-nav__link" to={`/services/${prev.id}`}>
              <span className="sd-nav__dir mono">Previous line</span>
              <span className="sd-nav__title">{prev.title}</span>
            </Link>
           
            <Link
              className="sd-nav__link sd-nav__link--next"
              to={`/services/${next.id}`}
            >
              <span className="sd-nav__dir mono">Next line</span>
              <span className="sd-nav__title">{next.title}</span>
            </Link>
          </div>
        </nav>
      </Section>

      <Section tone="dark">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                <RevealText text="How it runs" />
              </p>
              <RevealText
                as="h2"
                className="h2 h2--inverse"
                text="Four steps. One way of working."
              />
            </div>
            <RevealText
              as="p"
              className="section-head__note"
              text="Whatever the line, every project runs through the same four steps."
            />
          </div>

          <div className="step-chart" ref={chartRef}>
            {process.map((step) => (
              <div className="step-chart__bar" key={step.number}>
                <span className="step-chart__num mono">{step.number}</span>
                <h3 className="step-chart__title">{step.title}</h3>
                <p className="step-chart__text">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                <RevealText text="Other service lines" />
              </p>
              <RevealText
                as="h2"
                className="h2"
                text="The brand rarely needs just one."
              />
            </div>
            <RevealText
              as="p"
              className="section-head__note"
              text="Most projects touch two or three service lines. Here is the rest of the 360°."
            />
          </div>

          <div className="service-grid">
            {related.map((item) => (
              <Link
                className="service-card"
                to={`/services/${item.id}`}
                key={item.id}
              >
                <div className="service-card__top">
                  <span className="mono">{item.number}</span>
                  <Icon name={item.icon} size={22} />
                </div>
                <RevealText
                  as="h3"
                  className="service-card__title"
                  text={item.title}
                />
                <RevealText
                  as="p"
                  className="service-card__text"
                  text={item.short}
                />
                <span className="service-card__more">
                  View service <Icon name="arrow" size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* <CTASection
        eyebrow={`${service.title} · Next step`}
        title="Have a goal for this line?"
        text="Tell us what needs to move. We will scope this service and the lines it connects to."
      /> */}
    </>
  );
}
