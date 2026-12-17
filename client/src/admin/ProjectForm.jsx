import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import Field from './Field.jsx'
import { uploadImage } from './upload.js'

const EMPTY = {
  title: '',
  description: '',
  categoryId: '',
  githubUrl: '',
  siteUrl: '',
  date: '',
  labelIds: [],
  skillIds: [],
}

function toForm(project) {
  return {
    title: project.title,
    description: project.description,
    categoryId: String(project.category.id),
    githubUrl: project.githubUrl,
    siteUrl: project.siteUrl,
    date: project.date ?? '',
    labelIds: project.labels.map((label) => label.id),
    skillIds: project.skills.map((skill) => skill.id),
  }
}

export default function ProjectForm() {
  const { id } = useParams()
  const isNew = id === undefined
  useDocumentTitle(isNew ? 'Nouveau projet' : 'Modifier le projet')
  const project = useApi(isNew ? null : `/admin/projects/${id}`)

  if (!isNew && project.error) return <ErrorState error={project.error} onRetry={project.reload} />
  if (!isNew && !project.data) return <Loading />

  // La clé recrée le formulaire quand on passe d'un projet à un autre.
  return <ProjectEditor key={id ?? 'new'} id={id} project={project} />
}

function ProjectEditor({ id, project }) {
  const isNew = id === undefined
  const navigate = useNavigate()
  const categories = useApi('/admin/categories')
  const labels = useApi('/admin/labels')
  const skills = useApi('/admin/skills')

  const [values, setValues] = useState(() => (project.data ? toForm(project.data) : EMPTY))
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const update = (event) => {
    const { name, value, type, checked } = event.target
    setValues((previous) => ({ ...previous, [name]: type === 'checkbox' ? checked : value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  // Coche / décoche un label ou une compétence (listes d'identifiants).
  const toggle = (key, itemId) =>
    setValues((previous) => ({
      ...previous,
      [key]: previous[key].includes(itemId)
        ? previous[key].filter((value) => value !== itemId)
        : [...previous[key], itemId],
    }))

  const [capturing, setCapturing] = useState(false)

  // Captures automatiques du site en ligne (ordinateur + mobile)
  const capture = async (projectId) => {
    setCapturing(true)
    setMessage({ type: 'success', text: 'Captures du site en ligne en cours… (10 à 30 secondes)' })
    try {
      await api(`/admin/projects/${projectId}/screenshots`, { method: 'POST' })
      setMessage({ type: 'success', text: 'Projet enregistré : captures du site ajoutées aux images.' })
      return true
    } catch (captureError) {
      setMessage({ type: 'error', text: `Projet enregistré, mais ${captureError.message.charAt(0).toLowerCase()}${captureError.message.slice(1)}` })
      return false
    } finally {
      setCapturing(false)
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const saved = await api(isNew ? '/admin/projects' : `/admin/projects/${id}`, {
        method: isNew ? 'POST' : 'PUT',
        body: values,
      })
      // Site en ligne et aucune image : les captures sont ajoutées automatiquement
      const autoCapture = Boolean(saved.siteUrl) && saved.images.length === 0
      if (isNew) {
        if (autoCapture) await capture(saved.id)
        navigate(`/admin/projets/${saved.id}`, { replace: true })
      } else {
        setMessage({ type: 'success', text: 'Projet enregistré.' })
        if (autoCapture) {
          await capture(saved.id)
          project.reload()
        }
      }
    } catch (saveError) {
      setErrors(saveError.details ?? {})
      setMessage({ type: 'error', text: saveError.message })
    } finally {
      setSaving(false)
    }
  }

  const uploadGallery = async (event) => {
    const files = [...(event.target.files ?? [])]
    event.target.value = ''
    if (files.length === 0) return
    setUploading(true)
    try {
      for (const file of files) {
        await uploadImage(file, { alt: values.title, projectId: id })
      }
      project.reload()
    } catch (uploadError) {
      setMessage({ type: 'error', text: uploadError.message })
    } finally {
      setUploading(false)
    }
  }

  const detachImage = async (image) => {
    if (!window.confirm('Supprimer cette image ?')) return
    await api(`/admin/images/${image.id}`, { method: 'DELETE' })
    project.reload()
  }

  return (
    <>
      <header className="admin__header">
        <div>
          <Link to="/admin/projets" className="text-link">
            ← Projets
          </Link>
          <h1>{isNew ? 'Nouveau projet' : values.title || 'Projet'}</h1>
        </div>
      </header>

      <form className="form" onSubmit={submit}>
        <section className="admin__panel">
          <h2>Informations</h2>
          <div className="form">
            <Field label="Titre" name="title" required maxLength={150} value={values.title} onChange={update} error={errors.title} />
            <Field
              label="Description"
              name="description"
              as="textarea"
              rows={10}
              optional
              value={values.description}
              onChange={update}
              error={errors.description}
              hint="Séparez les paragraphes par une ligne vide. Le premier paragraphe sert de résumé dans les listes."
            />
            <div className="form__row">
              <Field label="Catégorie" name="categoryId" as="select" required value={values.categoryId} onChange={update} error={errors.categoryId}>
                <option value="">— Choisir —</option>
                {categories.data?.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Field>
              <Field label="Date de réalisation" name="date" type="date" optional value={values.date} onChange={update} error={errors.date} />
            </div>
          </div>
        </section>

        <section className="admin__panel">
          <h2>Labels</h2>
          <Picker items={labels.data} selected={values.labelIds} onToggle={(itemId) => toggle('labelIds', itemId)} empty="Aucun label." link="/admin/labels" />
        </section>

        <section className="admin__panel">
          <h2>Compétences utilisées</h2>
          <Picker items={skills.data} selected={values.skillIds} onToggle={(itemId) => toggle('skillIds', itemId)} empty="Aucune compétence." link="/admin/competences" />
        </section>

        <section className="admin__panel">
          <h2>Liens</h2>
          <div className="form">
            <Field
              label="Site en ligne"
              name="siteUrl"
              type="url"
              optional
              placeholder="https://…"
              value={values.siteUrl}
              onChange={update}
              error={errors.siteUrl}
              hint="Si le projet n’a pas encore d’images, des captures du site (ordinateur et mobile) sont ajoutées automatiquement à l’enregistrement."
            />
            <Field label="Dépôt GitHub" name="githubUrl" type="url" optional placeholder="https://github.com/…" value={values.githubUrl} onChange={update} error={errors.githubUrl} />
          </div>
        </section>

        {!isNew && (
          <section className="admin__panel">
            <h2>Images</h2>
            <p className="muted" style={{ marginBottom: 16 }}>
              La première image sert de couverture du projet.
            </p>
            {project.data?.images.length ? (
              <ul className="media-grid" style={{ marginBottom: 16 }}>
                {project.data.images.map((image) => (
                  <li key={image.id} className="media-card">
                    <img src={image.url} alt={image.alt} />
                    <div className="media-card__body">
                      <button type="button" className="button button--small button--danger" onClick={() => detachImage(image)}>
                        Supprimer
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted" style={{ marginBottom: 16 }}>
                Aucune image pour ce projet.
              </p>
            )}
            <label className="button button--small">
              {uploading ? 'Envoi…' : 'Ajouter des images'}
              <input type="file" accept="image/*" multiple hidden onChange={uploadGallery} disabled={uploading} />
            </label>
            {project.data?.siteUrl && (
              <button
                type="button"
                className="button button--small"
                style={{ marginLeft: 8 }}
                disabled={capturing}
                onClick={async () => {
                  if (await capture(id)) project.reload()
                }}
              >
                {capturing ? 'Capture en cours…' : 'Capturer le site en ligne'}
              </button>
            )}
          </section>
        )}

        {message && (
          <p className={`alert alert--${message.type}`} role="status">
            {message.text}
          </p>
        )}
        <div className="form__actions">
          <button type="submit" className="button button--primary" disabled={saving || uploading || capturing}>
            {capturing ? 'Captures en cours…' : saving ? 'Enregistrement…' : isNew ? 'Créer le projet' : 'Enregistrer'}
          </button>
          <Link to="/admin/projets" className="button button--ghost">
            Retour
          </Link>
        </div>
      </form>
    </>
  )
}

function Picker({ items, selected, onToggle, empty, link }) {
  if (!items) return <Loading />
  if (items.length === 0) {
    return (
      <p className="muted">
        {empty} <Link to={link}>En créer</Link>
      </p>
    )
  }
  return (
    <div className="label-picker">
      {items.map((item) => (
        <label key={item.id}>
          <input type="checkbox" checked={selected.includes(item.id)} onChange={() => onToggle(item.id)} />
          {item.name}
        </label>
      ))}
    </div>
  )
}
