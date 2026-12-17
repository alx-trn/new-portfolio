import { useState } from 'react'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import Field from './Field.jsx'
import { uploadAvatar as sendAvatar } from './upload.js'

// Colonnes de la table utilisateur (hors mot de passe et CV).
const FIELDS = ['firstName', 'lastName', 'email', 'about', 'githubUrl', 'linkedinUrl', 'avatarUrl']

export default function AdminProfile() {
  useDocumentTitle('Profil')
  const profile = useApi('/admin/profile')

  if (profile.error) return <ErrorState error={profile.error} onRetry={profile.reload} />
  if (!profile.data) return <Loading />
  return <ProfileEditor profile={profile} />
}

function ProfileEditor({ profile }) {
  const [values, setValues] = useState(() => Object.fromEntries(FIELDS.map((key) => [key, profile.data[key] ?? ''])))
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  const update = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  const run = async (action, success) => {
    setBusy(true)
    setMessage(null)
    try {
      const data = await action()
      if (data) profile.setData(data)
      setMessage({ type: 'success', text: success })
    } catch (error) {
      setErrors(error.details ?? {})
      setMessage({ type: 'error', text: error.message })
    } finally {
      setBusy(false)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    run(() => api('/admin/profile', { method: 'PUT', body: values }), 'Profil enregistré.')
  }

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    run(async () => {
      const data = await sendAvatar(file)
      setValues((previous) => ({ ...previous, avatarUrl: data.avatarUrl }))
      return data
    }, 'Photo mise à jour.')
  }

  const uploadCv = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const form = new FormData()
    form.append('cv', file)
    run(() => api('/admin/profile/cv', { method: 'POST', body: form }), 'CV mis à jour.')
  }

  const removeCv = () => {
    if (!window.confirm('Retirer le CV du site ?')) return
    run(() => api('/admin/profile/cv', { method: 'DELETE' }), 'CV retiré.')
  }

  const field = (name, label, props = {}) => (
    <Field label={label} name={name} value={values[name]} onChange={update} error={errors[name]} {...props} />
  )

  return (
    <>
      <header className="admin__header">
        <h1>Profil &amp; CV</h1>
      </header>

      <form className="form" onSubmit={submit}>
        <section className="admin__panel">
          <h2>Identité</h2>
          <div className="form">
            <div className="form__row">
              {field('firstName', 'Prénom', { required: true, maxLength: 100 })}
              {field('lastName', 'Nom', { required: true, maxLength: 100 })}
            </div>
            {field('about', 'Description', { as: 'textarea', rows: 7, maxLength: 5000, optional: true, hint: 'Section « À propos » de l’accueil. Séparez les paragraphes par une ligne vide.' })}
          </div>
        </section>

        <section className="admin__panel">
          <h2>Compte &amp; liens</h2>
          <div className="form">
            {field('email', 'E-mail de connexion', { type: 'email', required: true, hint: 'Sert à vous connecter à l’administration. Il n’est pas affiché sur le site.' })}
            <div className="form__row">
              {field('githubUrl', 'GitHub', { type: 'url', optional: true, placeholder: 'https://github.com/…' })}
              {field('linkedinUrl', 'LinkedIn', { type: 'url', optional: true, placeholder: 'https://www.linkedin.com/in/…' })}
            </div>
          </div>
        </section>

        <section className="admin__panel">
          <h2>Photo</h2>
          <div className="form">
            {field('avatarUrl', 'Adresse de la photo', { optional: true })}
            <div className="form__actions">
              <label className="button button--small">
                Envoyer une photo
                <input type="file" accept="image/*" hidden onChange={uploadAvatar} disabled={busy} />
              </label>
              {values.avatarUrl && <img className="upload-preview" src={values.avatarUrl} alt="Aperçu de la photo" />}
            </div>
          </div>
        </section>

        {message && (
          <p className={`alert alert--${message.type}`} role="status">
            {message.text}
          </p>
        )}
        <div className="form__actions">
          <button type="submit" className="button button--primary" disabled={busy}>
            Enregistrer le profil
          </button>
        </div>
      </form>

      <section className="admin__panel" style={{ marginTop: 24 }}>
        <h2>CV (PDF)</h2>
        <p className="muted" style={{ marginBottom: 16 }}>
          {profile.data.cvLink ? 'Un CV est en ligne.' : 'Aucun CV en ligne.'} PDF uniquement, 10 Mo maximum.
        </p>
        <div className="form__actions">
          <label className="button button--small">
            {profile.data.cvLink ? 'Remplacer le CV' : 'Envoyer un CV'}
            <input type="file" accept="application/pdf" hidden onChange={uploadCv} disabled={busy} />
          </label>
          {profile.data.cvLink && (
            <>
              <a className="button button--small button--ghost" href="/api/cv" target="_blank" rel="noreferrer">
                Voir
              </a>
              <button type="button" className="button button--small button--danger" onClick={removeCv} disabled={busy}>
                Retirer
              </button>
            </>
          )}
        </div>
      </section>
      <TwoFactorPanel />
    </>
  )
}

/** Activation / désactivation de la double authentification (code à 6 chiffres). */
function TwoFactorPanel() {
  const status = useApi('/admin/2fa')
  const [setup, setSetup] = useState(null)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  const run = async (action) => {
    setBusy(true)
    setMessage(null)
    try {
      await action()
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setBusy(false)
    }
  }

  const start = () =>
    run(async () => {
      setSetup(await api('/admin/2fa/setup', { method: 'POST' }))
      setCode('')
    })

  const enable = (event) => {
    event.preventDefault()
    run(async () => {
      await api('/admin/2fa/enable', { method: 'POST', body: { code } })
      setSetup(null)
      setCode('')
      status.setData({ enabled: true })
      setMessage({ type: 'success', text: 'Double authentification activée : un code sera demandé à chaque connexion.' })
    })
  }

  const disable = (event) => {
    event.preventDefault()
    if (!window.confirm('Désactiver la double authentification ?')) return
    run(async () => {
      await api('/admin/2fa/disable', { method: 'POST', body: { code } })
      setCode('')
      status.setData({ enabled: false })
      setMessage({ type: 'success', text: 'Double authentification désactivée.' })
    })
  }

  const codeField = (
    <Field
      label="Code à 6 chiffres"
      name="code"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={7}
      required
      value={code}
      onChange={(event) => setCode(event.target.value)}
    />
  )

  return (
    <section className="admin__panel" style={{ marginTop: 24 }}>
      <h2>Double authentification</h2>
      {!status.data ? (
        <p className="muted">Chargement…</p>
      ) : status.data.enabled ? (
        <form className="form" onSubmit={disable}>
          <p className="muted">
            Activée : après le mot de passe, un code à 6 chiffres de votre application d’authentification est demandé.
            Pour la désactiver, saisissez un code actuel.
          </p>
          {codeField}
          <div className="form__actions">
            <button type="submit" className="button button--danger" disabled={busy}>
              Désactiver
            </button>
          </div>
        </form>
      ) : setup ? (
        <form className="form" onSubmit={enable}>
          <p className="muted">
            1. Scannez ce QR code avec une application d’authentification (Google Authenticator, Microsoft
            Authenticator, 2FAS…). 2. Saisissez le code à 6 chiffres affiché pour « Portfolio ».
          </p>
          <div className="two-factor__setup">
            <img src={setup.qrCode} alt="QR code à scanner avec l’application d’authentification" width="180" height="180" />
            <p className="muted">
              Impossible de scanner ? Saisissez cette clé dans l’application :
              <br />
              <code className="two-factor__secret">{setup.secret.match(/.{1,4}/g).join(' ')}</code>
            </p>
          </div>
          {codeField}
          <div className="form__actions">
            <button type="submit" className="button button--primary" disabled={busy}>
              Activer
            </button>
            <button type="button" className="button button--ghost" onClick={() => setSetup(null)}>
              Annuler
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="muted" style={{ marginBottom: 16 }}>
            Désactivée. Avec la double authentification, votre mot de passe seul ne suffit plus pour entrer : il faut
            aussi le code affiché par une application sur votre téléphone.
          </p>
          <button type="button" className="button button--primary" onClick={start} disabled={busy}>
            Activer la double authentification
          </button>
        </>
      )}
      {message && (
        <p className={`alert alert--${message.type}`} role="status" style={{ marginTop: 16 }}>
          {message.text}
        </p>
      )}
    </section>
  )
}
