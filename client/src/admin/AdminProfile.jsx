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
    </>
  )
}
