import { useState } from 'react'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatSize, uploadImage } from './upload.js'

export default function AdminImages() {
  useDocumentTitle('Images')
  const images = useApi('/admin/images')
  const projects = useApi('/admin/projects')
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState(null)

  const upload = async (event) => {
    const files = [...(event.target.files ?? [])]
    event.target.value = ''
    setUploading(true)
    setMessage(null)
    try {
      for (const file of files) await uploadImage(file)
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

  const copy = (image) => navigator.clipboard?.writeText(image.url)

  return (
    <>
      <header className="admin__header">
        <h1>Images</h1>
        <label className="button button--primary">
          {uploading ? 'Envoi…' : 'Envoyer des images'}
          <input type="file" accept="image/*" multiple hidden onChange={upload} disabled={uploading} />
        </label>
      </header>
      {message && (
        <p className="alert alert--error" role="alert" style={{ marginBottom: 24 }}>
          {message}
        </p>
      )}
      <section className="admin__panel">
        <p className="muted" style={{ marginBottom: 20 }}>
          JPG, PNG, WebP, GIF ou AVIF, 5 Mo maximum. Une image associée à un projet apparaît dans sa galerie.
        </p>
        {images.loading && !images.data && <Loading />}
        {images.error && <ErrorState error={images.error} onRetry={images.reload} />}
        {images.data &&
          (images.data.length === 0 ? (
            <p className="muted">La médiathèque est vide.</p>
          ) : (
            <ul className="media-grid">
              {images.data.map((image) => (
                <li key={image.id} className="media-card">
                  <img src={image.url} alt={image.alt} loading="lazy" />
                  <div className="media-card__body">
                    <span className="muted">
                      {image.originalName} · {formatSize(image.sizeBytes)}
                    </span>
                    <input
                      className="input"
                      aria-label="Texte alternatif"
                      placeholder="Texte alternatif"
                      defaultValue={image.alt}
                      onBlur={(event) => event.target.value !== image.alt && patch(image, { alt: event.target.value })}
                    />
                    <select
                      className="select"
                      aria-label="Projet associé"
                      value={image.projectId ?? ''}
                      onChange={(event) => patch(image, { projectId: event.target.value || null })}
                    >
                      <option value="">— Aucun projet —</option>
                      {projects.data?.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.title}
                        </option>
                      ))}
                    </select>
                    <div className="table__actions" style={{ justifyContent: 'flex-start' }}>
                      <button type="button" className="button button--small" onClick={() => copy(image)}>
                        Copier l’URL
                      </button>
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
