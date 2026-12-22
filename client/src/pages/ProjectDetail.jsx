import { useState } from 'react'
import { Link, useLocation, useOutletContext, useParams } from 'react-router'
import Icon from '../components/Icon.jsx'
import Lightbox from '../components/Lightbox.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import Tag from '../components/Tag.jsx'
import { useApi } from '../hooks/useApi.js'
import { useSeo } from '../hooks/useSeo.js'
import { notFoundMeta, projectMeta } from '../seo.js'
import { useSiteUrl } from '../ssr.js'

function formatMonth(date) {
  if (!date) return ''
  const value = new Date(`${date}T00:00:00`)
  return Number.isNaN(value.getTime()) ? date : value.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
}

export default function ProjectDetail() {
  const { id } = useParams()
  const { data, error, loading, reload } = useApi(`/projects/${encodeURIComponent(id)}`)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const portfolio = useOutletContext()
  const site = useSiteUrl()
  const { pathname } = useLocation()
  useSeo(
    data
      ? projectMeta(site, data, portfolio?.data?.profile)
      : error?.status === 404 || error?.status === 400
        ? notFoundMeta(site, pathname)
        : null,
  )

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { project, previous, next } = data
  const images = project.images.map((image, index) => ({
    ...image,
    alt: image.alt || `Capture d’écran ${index + 1} du projet « ${project.title} »`,
  }))
  const gallery = images.slice(1)

  return (
    <article className="project-detail container">
      <Link to="/projets" className="text-link project-detail__back">
        <Icon name="arrowLeft" /> Tous les projets
      </Link>

      <header className="project-detail__header">
        <p className="page-head__eyebrow">
          {project.category.name}
          {project.date && ` · ${formatMonth(project.date)}`}
        </p>
        <h1>{project.title}</h1>
        {project.labels.length > 0 && (
          <ul className="tag-list">
            {project.labels.map((label) => (
              <Tag key={label.id} label={label} />
            ))}
          </ul>
        )}
      </header>

      {project.coverUrl && (
        <button type="button" className="project-detail__cover" onClick={() => setLightboxIndex(0)}>
          <img src={project.coverUrl} alt={images[0]?.alt ?? ''} />
        </button>
      )}

      <div className="project-detail__layout">
        <section className="project-detail__description">
          <h2>Le projet</h2>
          {project.description ? <Paragraphs text={project.description} /> : <p className="muted">Description à venir.</p>}
        </section>

        <aside className="project-detail__aside">
          <dl>
            <div>
              <dt>
                <Icon name="folder" /> Catégorie
              </dt>
              <dd>{project.category.name}</dd>
            </div>
            <div>
              <dt>
                <Icon name="calendar" /> Réalisation
              </dt>
              <dd>{formatMonth(project.date) || '—'}</dd>
            </div>
            {project.skills.length > 0 && (
              <div>
                <dt>
                  <Icon name="code" /> Compétences utilisées
                </dt>
                <dd>
                  <ul className="tag-list">
                    {project.skills.map((skill) => (
                      <Tag key={skill.id} label={skill} />
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
          {(project.siteUrl || project.githubUrl) && (
            <div className="project-detail__links">
              {project.siteUrl && (
                <a className="text-link text-link--icon" href={project.siteUrl} target="_blank" rel="noreferrer">
                  <Icon name="globe" /> Voir le site en ligne
                </a>
              )}
              {project.githubUrl && (
                <a className="text-link text-link--icon" href={project.githubUrl} target="_blank" rel="noreferrer">
                  <Icon name="github" /> Voir le code sur GitHub
                </a>
              )}
            </div>
          )}
        </aside>
      </div>

      {gallery.length > 0 && (
        <section className="project-detail__gallery">
          <h2>Galerie</h2>
          <ul className="gallery">
            {gallery.map((image, index) => (
              <li key={image.id}>
                <button type="button" className="gallery__item" onClick={() => setLightboxIndex(index + 1)}>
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
