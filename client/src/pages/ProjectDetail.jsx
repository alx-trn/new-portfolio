import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Icon from '../components/Icon.jsx'
import Lightbox from '../components/Lightbox.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import Tag from '../components/Tag.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function formatMonth(date) {
  if (!date) return ''
  const value = new Date(`${date}T00:00:00`)
  return Number.isNaN(value.getTime()) ? date : value.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
}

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
        <Icon name="arrowLeft" /> Tous les projets
      </Link>

      <header className="project-detail__header">
        <h1>{project.title}</h1>
      </header>

      <dl className="project-detail__specs">
        <div>
          <dt>Catégorie</dt>
          <dd>{project.category?.name ?? '—'}</dd>
        </div>
        <div>
          <dt>Réalisation</dt>
          <dd>{formatMonth(project.date) || '—'}</dd>
        </div>
        <div>
          <dt>Labels</dt>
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
          <dt>Code</dt>
          <dd className="project-detail__links">
            {project.githubUrl ? (
              <a className="text-link" href={project.githubUrl} target="_blank" rel="noreferrer">
                Voir sur GitHub <Icon name="arrowUpRight" />
              </a>
            ) : (
              '—'
            )}
          </dd>
        </div>
      </dl>

      {project.coverUrl && (
        <figure className="project-detail__cover">
          <img src={project.coverUrl} alt="" />
        </figure>
      )}

      <section className="project-detail__block">
        <h2>Le projet</h2>
        {project.description ? <Paragraphs text={project.description} /> : <p className="muted">Description à venir.</p>}
      </section>

      {project.skills.length > 0 && (
        <section className="project-detail__block">
          <h2>Compétences utilisées</h2>
          <ul className="tag-list">
            {project.skills.map((skill) => (
              <Tag key={skill.id} label={skill} />
            ))}
          </ul>
        </section>
      )}

      {images.length > 0 && (
        <section className="project-detail__block">
          <h2>Galerie</h2>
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
