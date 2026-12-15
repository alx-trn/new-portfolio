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

  return (
    <article className="project-detail container">
      <Link to="/projets" className="text-link project-detail__back">
        <Icon name="arrowLeft" /> Tous les projets
      </Link>

      <header className="project-detail__header">
        <p className="eyebrow">
          {[project.category?.name, project.year].filter(Boolean).join(' · ') || 'Projet'}
        </p>
        <h1>{project.title}</h1>
        {project.summary && <p className="project-detail__lead">{project.summary}</p>}
      </header>

      {project.coverUrl && (
        <figure className="project-detail__cover">
          <img src={project.coverUrl} alt="" />
        </figure>
      )}

      <div className="project-detail__layout">
        <div>
          {project.description ? (
            <Paragraphs text={project.description} />
          ) : (
            <p className="muted">Description à venir.</p>
          )}

          {project.images.length > 0 && (
            <>
              <h2 className="project-detail__section-title">Galerie</h2>
              <ul className="gallery">
                {project.images.map((image, index) => (
                  <li key={image.id}>
                    <button type="button" className="gallery__item" onClick={() => setLightboxIndex(index)}>
                      <img src={image.url} alt={image.alt || `Capture ${index + 1} de ${project.title}`} loading="lazy" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="project-detail__aside">
          <dl>
            {project.category && (
              <div>
                <dt>Catégorie</dt>
                <dd>{project.category.name}</dd>
              </div>
            )}
            {project.year && (
              <div>
                <dt>Année</dt>
                <dd>{project.year}</dd>
              </div>
            )}
            {project.labels.length > 0 && (
              <div>
                <dt>Technologies</dt>
                <dd>
                  <ul className="tag-list">
                    {project.labels.map((label) => (
                      <Tag key={label.id} label={label} />
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
          {(project.demoUrl || project.repoUrl) && (
            <div className="project-detail__links">
              {project.demoUrl && (
                <a className="button button--primary" href={project.demoUrl} target="_blank" rel="noreferrer">
                  Voir le projet <Icon name="external" />
                </a>
              )}
              {project.repoUrl && (
                <a className="button" href={project.repoUrl} target="_blank" rel="noreferrer">
                  <Icon name="github" /> Code source
                </a>
              )}
            </div>
          )}
        </aside>
      </div>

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
        <Lightbox
          images={project.images.map((image, index) => ({
            ...image,
            alt: image.alt || `Capture ${index + 1} de ${project.title}`,
          }))}
          index={lightboxIndex}
          onChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </article>
  )
}
