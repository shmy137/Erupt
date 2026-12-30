import { useMemo, useState } from 'react'
import Icon from './Icon'
import { site } from '../data/site'
import { services } from '../data/services'

const CONTACT_SOCIALS = [
  { key: 'instagram', label: 'Instagram', icon: 'instagram', href: site.socials.instagram },
  { key: 'facebook', label: 'Facebook', icon: 'facebook', href: site.socials.facebook },
  { key: 'linkedin', label: 'LinkedIn', icon: 'linkedin', href: site.socials.linkedin },

  // { key: 'behance', label: 'Behance', icon: 'behance', href: site.socials.behance },
  // { key: 'dribbble', label: 'Dribbble', icon: 'dribbble', href: site.socials.dribbble },
]

const INITIAL_FORM = {
  name: '',
  email: '',
  company: '',
  service: '',
  message: '',
}

function ContactFormFields({ form, update, idPrefix }) {
  return (
    <>
      <div className="field-row">
        <div className="field">
          <label htmlFor={`${idPrefix}-name`}>Your name</label>
          <input
            id={`${idPrefix}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            value={form.name}
            onChange={update}
          />
        </div>
        <div className="field">
          <label htmlFor={`${idPrefix}-email`}>Email</label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={update}
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor={`${idPrefix}-company`}>Company / brand</label>
          <input
            id={`${idPrefix}-company`}
            name="company"
            type="text"
            autoComplete="organization"
            value={form.company}
            onChange={update}
          />
        </div>
        <div className="field">
          <label htmlFor={`${idPrefix}-service`}>What do you need?</label>
          <select id={`${idPrefix}-service`} name="service" value={form.service} onChange={update}>
            <option value="">Not sure yet</option>
            {services.map((service) => (
              <option key={service.id} value={service.title}>
                {service.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-message`}>Tell us about the project</label>
        <textarea
          id={`${idPrefix}-message`}
          name="message"
          rows="5"
          required
          value={form.message}
          onChange={update}
          placeholder="What are you building, who is it for and what needs to change?"
        />
      </div>
    </>
  )
}

function ContactHeading() {
  return (
    <div className="contact-heading">
      <p className="eyebrow contact-section__eyebrow">Talk to a person, not a form.</p>
      <h2 className="h2 contact-section__title">Let’s make your brand impossible to ignore.</h2>
    </div>
  )
}

function ContactBody() {
  return (
    <div className="contact-body">
      <p className="contact-section__intro">
        Share the brief, the budget range or simply the problem you’re facing. We’ll come back with a plan.
      </p>

      <ul className="contact-details__list">
        <li>
          <span className="contact-details__icon" aria-hidden="true">
            <Icon name="mail" size={20} />
          </span>
          <div>
            <span className="contact-details__label">Email</span>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </li>
        <li>
          <span className="contact-details__icon" aria-hidden="true">
            <Icon name="phone" size={20} />
          </span>
          <div>
            <span className="contact-details__label">Phone</span>
            <a href={site.phoneHref}>{site.phone}</a>
          </div>
        </li>
      </ul>

      <div className="contact-socials">
        <p className="contact-socials__label">Follow the studio</p>
        <div className="contact-socials__row">
          {CONTACT_SOCIALS.map((social) => (
            <a
              key={social.key}
              className="contact-social"
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              title={social.label}
            >
              <Icon name={social.icon} size={20} />
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

function MobileWizard({ form, update, onSubmit, status }) {
  const [step, setStep] = useState(0)

  const steps = useMemo(
    () => [
      { title: 'Tell us about your project', note: 'A short line is enough to begin.' },
      { title: 'What do you need from us?', note: 'Pick the closest service.' },
      { title: 'How can we reach you?', note: 'We’ll reply within one working day.' },
    ],
    []
  )

  const goBack = () => setStep((current) => Math.max(0, current - 1))

  const handleNext = (event) => {
    event.preventDefault()
    if (step < steps.length - 1) setStep((current) => current + 1)
    else onSubmit(event)
  }

  return (
    <div className="contact-wizard">
      <div className="contact-wizard__progress" aria-hidden="true">
        <span className={step >= 0 ? 'is-active' : ''} />
        <span className={step >= 1 ? 'is-active' : ''} />
        <span className={step >= 2 ? 'is-active' : ''} />
      </div>

      <div className="contact-wizard__head">
        <span className="contact-wizard__step">Step {step + 1} of {steps.length}</span>
        <h3 className="contact-wizard__title">{steps[step].title}</h3>
        <p className="contact-wizard__note">{steps[step].note}</p>
      </div>

      <form className="contact-form" onSubmit={handleNext}>
        {step === 0 ? (
          <>
            <div className="field">
              <label htmlFor="wizard-name">Your name</label>
              <input
                id="wizard-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={update}
              />
            </div>
            <div className="field">
              <label htmlFor="wizard-company">Company / brand</label>
              <input
                id="wizard-company"
                name="company"
                type="text"
                autoComplete="organization"
                value={form.company}
                onChange={update}
              />
            </div>
          </>
        ) : null}

        {step === 1 ? (
          <div className="field">
            <label htmlFor="wizard-service">What do you need?</label>
            <select id="wizard-service" name="service" value={form.service} onChange={update}>
              <option value="">Not sure yet</option>
              {services.map((service) => (
                <option key={service.id} value={service.title}>
                  {service.title}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {step === 2 ? (
          <>
            <div className="field">
              <label htmlFor="wizard-email">Email</label>
              <input
                id="wizard-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={update}
              />
            </div>
            <div className="field">
              <label htmlFor="wizard-message">Tell us about the project</label>
              <textarea
                id="wizard-message"
                name="message"
                rows="4"
                required
                value={form.message}
                onChange={update}
                placeholder="What are you building, who is it for and what needs to change?"
              />
            </div>
          </>
        ) : null}

        <div className="contact-form__foot contact-wizard__foot">
          {step > 0 ? (
            <button type="button" className="contact-wizard__back" onClick={goBack}>
              Back
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className="btn btn--primary contact-wizard__next">
            {step === steps.length - 1 ? 'Send the brief' : 'Next'}
            <Icon name="arrow" size={16} />
          </button>
        </div>

        {status ? (
          <p className="contact-form__status" role="status">
            {status}
          </p>
        ) : null}
      </form>
    </div>
  )
}

export default function ContactSection() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [status, setStatus] = useState('')

  const update = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const subject = `Project enquiry from ${form.name || 'the ERUPT website'}`
    const body = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Company: ${form.company || '—'}`,
      `Service: ${form.service || 'Not sure yet'}`,
      '',
      form.message,
    ].join('\n')
    const href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    window.location.href = href
    setStatus('Your email app should open with the brief ready to send.')
  }

  return (
    <section className="contact-section" id="contact">
      <div className="wrap contact-section__wrap">
        <div className="contact-grid">
          <ContactHeading />

          <div className="contact-card">
            <div className="contact-card__desktop">
              <div className="contact-card__head">
                <span className="contact-card__kicker">Start a project</span>
                <h2 className="h2 contact-card__title">Tell us what you’re building.</h2>
              </div>

              <form className="contact-form" onSubmit={handleSubmit}>
                <ContactFormFields form={form} update={update} idPrefix="desktop-contact" />

                <div className="contact-form__foot">
                  <button type="submit" className="btn btn--primary">
                    Send the brief
                    <Icon name="arrow" size={16} />
                  </button>
                  <p className="contact-form__note">
                    This opens your email app. Prefer WhatsApp?{' '}
                    <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
                      Message us directly
                    </a>
                    .
                  </p>
                </div>

                {status ? (
                  <p className="contact-form__status" role="status">
                    {status}
                  </p>
                ) : null}
              </form>
            </div>

            <div className="contact-card__mobile">
              <MobileWizard form={form} update={update} onSubmit={handleSubmit} status={status} />
            </div>
          </div>

          <ContactBody />
        </div>
      </div>
    </section>
  )
}
