import { Link } from 'react-router'
import Tag from './Tag.jsx'

export default function ProjectCard({ project, style }) {
  return (
    <article className="project-card reveal" style={style}>
      <div className="project-card__media">
        {project.coverUrl ? (
          <img src={project.coverUrl} alt="" loading="lazy" />
        ) : (
          <div className="project-card__placeholder" aria-hidden="true">
            {project.title.charAt(0)}
          </div>
        )}
      </div>
      <div className="project-card__body">
        <p className="project-card__meta">
          <span>{project.category?.name ?? 'Projet'}</span>
          {project.year && <span>{project.year}</span>}
        </p>
        <h3 className="project-card__title">
          <Link to={`/projets/${project.id}`}>{project.title}</Link>
        </h3>
        {project.summary && <p className="project-card__summary">{project.summary}</p>}
        {project.labels.length > 0 && (
          <ul className="tag-list" aria-label="Technologies">
            {project.labels.map((label) => (
              <Tag key={label.id} label={label} />
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
