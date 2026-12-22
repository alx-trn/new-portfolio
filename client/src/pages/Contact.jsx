import { useState } from 'react'
import { useOutletContext } from 'react-router'
import { api } from '../api/client.js'
import Icon from '../components/Icon.jsx'
import { useSeo } from '../hooks/useSeo.js'
import { contactMeta } from '../seo.js'
import { CONTACT_EMAIL } from '../site.js'
import { useSiteUrl } from '../ssr.js'

const EMPTY = { name: '', email: '', message: '', website: '' }

export default function Contact() {
  const { data } = useOutletContext()
  const profile = data?.profile
  useSeo(contactMeta(useSiteUrl(), profile))
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ state: 'idle', message: '' })

  const update = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setStatus({ state: 'sending', message: '' })
    try {
      await api('/contact', { method: 'POST', body: values })
      setValues(EMPTY)
      setErrors({})
      setStatus({ state: 'success', message: 'Merci ! Votre message a bien été envoyé, je vous réponds rapidement.' })
    } catch (error) {
      setErrors(error.details ?? {})
      setStatus({ state: 'error', message: error.message })
    }
  }

  const field = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: update,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  })

  const fieldError = (name) =>
    errors[name] && (
      <p className="field__error" id={`contact-${name}-error`}>
        {errors[name]}
      </p>
    )

  return (
    <div className="container">
      <header className="page-head">
        <h1>Écrivons-nous</h1>
        <p>Une offre de stage, un projet ou une simple question ? Laissez-moi un message, je réponds rapidement.</p>
      </header>

      <div className="contact">
        <aside className="contact__aside">
          <a className="contact__method" href={`mailto:${CONTACT_EMAIL}`}>
            <Icon name="mail" />
            <span>
              <small>E-mail</small>
              <strong>{CONTACT_EMAIL}</strong>
            </span>
          </a>
          {profile?.linkedinUrl && (
            <a className="contact__method" href={profile.linkedinUrl} target="_blank" rel="noreferrer">
              <Icon name="linkedin" />
              <span>
                <small>LinkedIn</small>
                <strong>alex-tiron</strong>
              </span>
            </a>
          )}
          {profile?.githubUrl && (
            <a className="contact__method" href={profile.githubUrl} target="_blank" rel="noreferrer">
              <Icon name="github" />
              <span>
                <small>GitHub</small>
                <strong>alx-trn</strong>
              </span>
            </a>
          )}
        </aside>

        <div className="contact__panel">
          <form className="form" onSubmit={submit} noValidate>
            <div className="form__row">
              <div className="field">
                <label className="field__label" htmlFor="contact-name">
                  Nom
                </label>
                <input className="input" autoComplete="name" required maxLength={100} {...field('name')} />
                {fieldError('name')}
              </div>
              <div className="field">
                <label className="field__label" htmlFor="contact-email">
                  E-mail
                </label>
                <input className="input" type="email" autoComplete="email" required maxLength={255} {...field('email')} />
                {fieldError('email')}
              </div>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="contact-message">
                Message
              </label>
              <textarea className="textarea" rows={7} required maxLength={5000} {...field('message')} />
              {fieldError('message')}
            </div>

            <div className="honeypot" aria-hidden="true">
              <label htmlFor="contact-website">Ne pas remplir</label>
              <input tabIndex={-1} autoComplete="off" {...field('website')} />
            </div>

            {status.message && (
              <p className={`alert alert--${status.state === 'success' ? 'success' : 'error'}`} role="status">
                {status.message}
              </p>
            )}

            <div className="form__actions">
              <button type="submit" className="button button--primary" disabled={status.state === 'sending'}>
                {status.state === 'sending' ? 'Envoi…' : 'Envoyer le message'}
                {status.state !== 'sending' && <Icon name="arrowUpRight" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
