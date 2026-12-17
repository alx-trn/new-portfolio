import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Icon from '../components/Icon.jsx'
import Lightbox from '../components/Lightbox.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import Tag from '../components/Tag.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export default function ProjectDetail() {
  const { id } = useParams()
  const { data, error, loading, reload } = useApi(`/projects/${encodeURIComponent(id)}`)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  useDocumentTitle(data?.project.title ?? 'Projet')

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { project, previous, next } = data
  const images = project.images.map((image, index) => ({
    ...image,
    alt: image.alt || `Capture ${index + 1} de ${project.title}`,
  }))

  return (
    <article className="project-detail container">
      <Link to="/projets" className="text-link project-detail__back">
        <Icon name="arrowLeft" /> Toutes les quêtes
      </Link>

      <header className="project-detail__header">
        <h1>{project.title}</h1>
        {project.summary && <p className="project-detail__lead">{project.summary}</p>}
      </header>

      <dl className="project-detail__specs">
        <div>
          <dt>Catégorie</dt>
          <dd>{project.category?.name ?? '—'}</dd>
        </div>
        <div>
          <dt>Année</dt>
          <dd>{project.year ?? '—'}</dd>
        </div>
        <div>
          <dt>Technologies</dt>
          <dd>
            {project.labels.length > 0 ? (
              <ul className="tag-list">
                {project.labels.map((label) => (
                  <Tag key={label.id} label={label} />
                ))}
              </ul>
            ) : (
              '—'
            )}
          </dd>
        </div>
        <div>
          <dt>Liens</dt>
          <dd className="project-detail__links">
            {project.demoUrl && (
              <a className="text-link" href={project.demoUrl} target="_blank" rel="noreferrer">
                Voir le projet <Icon name="arrowUpRight" />
              </a>
            )}
            {project.repoUrl && (
              <a className="text-link" href={project.repoUrl} target="_blank" rel="noreferrer">
                Code source <Icon name="arrowUpRight" />
              </a>
            )}
            {!project.demoUrl && !project.repoUrl && '—'}
          </dd>
        </div>
      </dl>

      {project.coverUrl && (
        <figure className="project-detail__cover">
          <img src={project.coverUrl} alt="" />
        </figure>
      )}

      <section className="project-detail__block">
        <h2>Récit de la quête</h2>
        {project.description ? <Paragraphs text={project.description} /> : <p className="muted">Description à venir.</p>}
      </section>

      {images.length > 0 && (
        <section className="project-detail__block">
          <h2>Souvenirs</h2>
          <ul className="gallery">
            {images.map((image, index) => (
              <li key={image.id}>
                <button type="button" className="gallery__item" onClick={() => setLightboxIndex(index)}>
                  <img src={image.url} alt={image.alt} loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {previous && next && (
        <nav className="project-detail__pager" aria-label="Autres projets">
          <Link to={`/projets/${previous.id}`}>
            <span>← Précédent</span>
            <strong>{previous.title}</strong>
          </Link>
          <Link to={`/projets/${next.id}`}>
            <span>Suivant →</span>
            <strong>{next.title}</strong>
          </Link>
        </nav>
      )}

      {lightboxIndex !== null && (
        <Lightbox images={images} index={lightboxIndex} onChange={setLightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}
    </article>
  )
}
