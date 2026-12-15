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
  summary: '',
  description: '',
  categoryId: '',
  coverUrl: '',
  repoUrl: '',
  demoUrl: '',
  year: String(new Date().getFullYear()),
  featured: false,
  published: true,
  position: 0,
  labelIds: [],
}

function toForm(project) {
  return {
    title: project.title,
    summary: project.summary,
    description: project.description,
    categoryId: project.category?.id ? String(project.category.id) : '',
    coverUrl: project.coverUrl,
    repoUrl: project.repoUrl,
    demoUrl: project.demoUrl,
    year: project.year ? String(project.year) : '',
    featured: project.featured,
    published: project.published,
    position: project.position,
    labelIds: project.labels.map((label) => label.id),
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

  const toggleLabel = (labelId) =>
    setValues((previous) => ({
      ...previous,
      labelIds: previous.labelIds.includes(labelId)
        ? previous.labelIds.filter((value) => value !== labelId)
        : [...previous.labelIds, labelId],
    }))

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const saved = await api(isNew ? '/admin/projects' : `/admin/projects/${id}`, {
        method: isNew ? 'POST' : 'PUT',
        body: values,
      })
      if (isNew) {
        navigate(`/admin/projets/${saved.id}`, { replace: true })
      } else {
        setMessage({ type: 'success', text: 'Projet enregistré.' })
      }
    } catch (saveError) {
      setErrors(saveError.details ?? {})
      setMessage({ type: 'error', text: saveError.message })
    } finally {
      setSaving(false)
    }
  }

  const uploadCover = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const image = await uploadImage(file, { alt: values.title })
      setValues((previous) => ({ ...previous, coverUrl: image.url }))
    } catch (uploadError) {
      setMessage({ type: 'error', text: uploadError.message })
    } finally {
      setUploading(false)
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
            <Field label="Titre" name="title" required maxLength={160} value={values.title} onChange={update} error={errors.title} />
            <Field
              label="Résumé"
              name="summary"
              optional
              maxLength={300}
              value={values.summary}
              onChange={update}
              error={errors.summary}
              hint="Une ou deux phrases affichées sur la carte du projet."
            />
            <Field
              label="Description"
              name="description"
              as="textarea"
              rows={10}
              optional
              value={values.description}
              onChange={update}
              error={errors.description}
              hint="Séparez les paragraphes par une ligne vide."
            />
            <div className="form__row">
              <Field label="Catégorie" name="categoryId" as="select" value={values.categoryId} onChange={update} error={errors.categoryId}>
                <option value="">— Aucune —</option>
                {categories.data?.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Field>
              <Field label="Année" name="year" type="number" min={1990} max={2100} optional value={values.year} onChange={update} error={errors.year} />
            </div>
          </div>
        </section>

        <section className="admin__panel">
          <h2>Technologies</h2>
          {labels.data?.length ? (
            <div className="label-picker">
              {labels.data.map((label) => (
                <label key={label.id}>
                  <input type="checkbox" checked={values.labelIds.includes(label.id)} onChange={() => toggleLabel(label.id)} />
                  <span className="swatch" style={{ background: label.color, marginRight: 0 }} />
                  {label.name}
                </label>
              ))}
            </div>
          ) : (
            <p className="muted">
              Aucun label. <Link to="/admin/labels">Créer des labels</Link>
            </p>
          )}
        </section>

        <section className="admin__panel">
          <h2>Liens &amp; visuel</h2>
          <div className="form">
            <div className="form__row">
              <Field label="Démo en ligne" name="demoUrl" type="url" optional placeholder="https://" value={values.demoUrl} onChange={update} error={errors.demoUrl} />
              <Field label="Code source" name="repoUrl" type="url" optional placeholder="https://github.com/…" value={values.repoUrl} onChange={update} error={errors.repoUrl} />
            </div>
            <Field
              label="Image de couverture (URL)"
              name="coverUrl"
              optional
              value={values.coverUrl}
              onChange={update}
              error={errors.coverUrl}
              hint="Collez une adresse ou envoyez une image ci-dessous."
            />
            <div className="form__actions">
              <label className="button button--small">
                {uploading ? 'Envoi…' : 'Envoyer une couverture'}
                <input type="file" accept="image/*" hidden onChange={uploadCover} disabled={uploading} />
              </label>
              {values.coverUrl && <img className="upload-preview" src={values.coverUrl} alt="Aperçu de la couverture" />}
            </div>
          </div>
        </section>

        {!isNew && (
          <section className="admin__panel">
            <h2>Galerie</h2>
            {project.data?.images.length ? (
              <ul className="media-grid" style={{ marginBottom: 16 }}>
                {project.data.images.map((image) => (
                  <li key={image.id} className="media-card">
                    <img src={image.url} alt={image.alt} />
                    <div className="media-card__body">
                      <button type="button" className="button button--small" onClick={() => setValues((previous) => ({ ...previous, coverUrl: image.url }))}>
                        Utiliser en couverture
                      </button>
                      <button type="button" className="button button--small button--danger" onClick={() => detachImage(image)}>
                        Supprimer
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted" style={{ marginBottom: 16 }}>
                Aucune image dans la galerie.
              </p>
            )}
            <label className="button button--small">
              {uploading ? 'Envoi…' : 'Ajouter des images'}
              <input type="file" accept="image/*" multiple hidden onChange={uploadGallery} disabled={uploading} />
            </label>
          </section>
        )}

        <section className="admin__panel">
          <h2>Publication</h2>
          <div className="form">
            <Field label="Publié sur le site" name="published" type="checkbox" checked={values.published} onChange={update} />
            <Field label="Mettre en avant sur la page d’accueil" name="featured" type="checkbox" checked={values.featured} onChange={update} />
            <Field
              label="Ordre d’affichage"
              name="position"
              type="number"
              value={values.position}
              onChange={update}
              error={errors.position}
              hint="Les plus petits nombres apparaissent en premier."
            />
          </div>
        </section>

        {message && (
          <p className={`alert alert--${message.type}`} role="status">
            {message.text}
          </p>
        )}
        <div className="form__actions">
          <button type="submit" className="button button--primary" disabled={saving || uploading}>
            {saving ? 'Enregistrement…' : isNew ? 'Créer le projet' : 'Enregistrer'}
          </button>
          <Link to="/admin/projets" className="button button--ghost">
            Retour
          </Link>
        </div>
      </form>
    </>
  )
}
