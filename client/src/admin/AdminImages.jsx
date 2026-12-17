import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { uploadImage } from './upload.js'

// Chaque image appartient à un projet (association « Contient »).
export default function AdminImages() {
  useDocumentTitle('Images')
  const images = useApi('/admin/images')
  const projects = useApi('/admin/projects')
  const [projectId, setProjectId] = useState('')
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState(null)

  const upload = async (event) => {
    const files = [...(event.target.files ?? [])]
    event.target.value = ''
    if (!projectId || files.length === 0) return
    setUploading(true)
    setMessage(null)
    try {
      for (const file of files) await uploadImage(file, { projectId })
      images.reload()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setUploading(false)
    }
  }

  const patch = async (image, body) => {
    try {
      const updated = await api(`/admin/images/${image.id}`, { method: 'PUT', body })
      images.setData((list) => list.map((item) => (item.id === image.id ? updated : item)))
    } catch (error) {
      setMessage(error.message)
    }
  }

  const remove = async (image) => {
    if (!window.confirm('Supprimer définitivement cette image ?')) return
    await api(`/admin/images/${image.id}`, { method: 'DELETE' })
    images.reload()
  }

  return (
    <>
      <header className="admin__header">
        <h1>Images</h1>
      </header>

      <section className="admin__panel">
        <h2>Ajouter des images</h2>
        {projects.data?.length === 0 ? (
          <p className="muted">
            Une image appartient toujours à un projet. <Link to="/admin/projets/nouveau">Créez d’abord un projet</Link>.
          </p>
        ) : (
          <div className="form__actions">
            <select
              className="select"
              aria-label="Projet"
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
              style={{ maxWidth: 320 }}
            >
              <option value="">— Choisir le projet —</option>
              {projects.data?.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
            <label className={`button button--primary${projectId ? '' : ' is-disabled'}`} aria-disabled={!projectId}>
              {uploading ? 'Envoi…' : 'Envoyer des images'}
              <input type="file" accept="image/*" multiple hidden onChange={upload} disabled={uploading || !projectId} />
            </label>
          </div>
        )}
        <p className="muted" style={{ marginTop: 12 }}>
          JPG, PNG, WebP, GIF ou AVIF, 5 Mo maximum. La première image d’un projet sert de couverture.
        </p>
        {message && (
          <p className="alert alert--error" role="alert" style={{ marginTop: 16 }}>
            {message}
          </p>
        )}
      </section>

      <section className="admin__panel">
        {images.loading && !images.data && <Loading />}
        {images.error && <ErrorState error={images.error} onRetry={images.reload} />}
        {images.data &&
          (images.data.length === 0 ? (
            <p className="muted">Aucune image pour le moment.</p>
          ) : (
            <ul className="media-grid">
              {images.data.map((image) => (
                <li key={image.id} className="media-card">
                  <img src={image.url} alt={image.alt ?? ''} loading="lazy" />
                  <div className="media-card__body">
                    <input
                      className="input"
                      aria-label="Texte alternatif"
                      placeholder="Texte alternatif"
                      defaultValue={image.alt ?? ''}
                      onBlur={(event) => event.target.value !== (image.alt ?? '') && patch(image, { alt: event.target.value })}
                    />
                    <select
                      className="select"
                      aria-label="Projet"
                      value={image.projectId}
                      onChange={(event) => patch(image, { projectId: event.target.value })}
                    >
                      {projects.data?.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.title}
                        </option>
                      ))}
                    </select>
                    <div className="table__actions" style={{ justifyContent: 'flex-start' }}>
                      <button type="button" className="button button--small button--danger" onClick={() => remove(image)}>
                        Supprimer
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ))}
      </section>
    </>
  )
}
