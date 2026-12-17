import { useState } from 'react'
import { useOutletContext } from 'react-router'
import { api } from '../api/client.js'
import Icon from '../components/Icon.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' }

export default function Contact() {
  useDocumentTitle('Contact')
  const { data } = useOutletContext()
  const profile = data?.profile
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
      setStatus({ state: 'success', message: 'Merci ! Votre message a bien été envoyé.' })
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
        <div className="page-head__top">
          <span>Contact</span>
          <span className="dot">Réponse sous 48 h</span>
        </div>
        <h1>écrivons-nous.</h1>
        <p>Une question, une opportunité ou simplement envie d’échanger ? Laissez-moi un message.</p>
      </header>

      <div className="contact">
        <aside className="contact__aside">
          {profile?.email && (
            <a className="contact__method" href={`mailto:${profile.email}`}>
              <span>E-mail</span>
              <strong>{profile.email}</strong>
            </a>
          )}
          {profile?.phone && (
            <a className="contact__method" href={`tel:${profile.phone.replace(/\s+/g, '')}`}>
              <span>Téléphone</span>
              <strong>{profile.phone}</strong>
            </a>
          )}
          {profile?.location && (
            <div className="contact__method">
              <span>Localisation</span>
              <strong>{profile.location}</strong>
            </div>
          )}
          {profile?.linkedinUrl && (
            <a className="contact__method" href={profile.linkedinUrl} target="_blank" rel="noreferrer">
              <span>LinkedIn</span>
              <strong>Voir le profil ↗</strong>
            </a>
          )}
        </aside>

        <div className="contact__panel">
          <form className="form form--line" onSubmit={submit} noValidate>
            <div className="form__row">
              <div className="field">
                <label className="field__label" htmlFor="contact-name">
                  Nom
                </label>
                <input className="input" autoComplete="name" required maxLength={120} {...field('name')} />
                {fieldError('name')}
              </div>
              <div className="field">
                <label className="field__label" htmlFor="contact-email">
                  E-mail
                </label>
                <input className="input" type="email" autoComplete="email" required maxLength={190} {...field('email')} />
                {fieldError('email')}
              </div>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="contact-subject">
                Sujet <span className="optional">(facultatif)</span>
              </label>
              <input className="input" maxLength={160} {...field('subject')} />
              {fieldError('subject')}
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
