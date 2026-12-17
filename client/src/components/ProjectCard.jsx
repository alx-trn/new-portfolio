import { Link } from 'react-router'
import Icon from './Icon.jsx'

/** Carte d'un projet : couverture (ou dégradé), catégorie, titre, résumé, labels. */
export default function ProjectCard({ project, style }) {
  return (
    <li className="project-card reveal" style={style}>
      <Link to={`/projets/${project.id}`} className="project-card__link">
        <div className="project-card__cover">
          {project.coverUrl ? (
            <img src={project.coverUrl} alt="" loading="lazy" />
          ) : (
            <span className="project-card__initial" aria-hidden="true">
              {project.title.charAt(0)}
            </span>
          )}
        </div>
        <div className="project-card__body">
          <p className="project-card__meta">
            {project.category.name}
            {project.year && <span> · {project.year}</span>}
          </p>
          <h3 className="project-card__title">
            {project.title}
            <Icon name="arrowUpRight" />
          </h3>
          {project.summary && <p className="project-card__summary">{project.summary}</p>}
          {project.labels.length > 0 && (
            <ul className="tag-list">
              {project.labels.map((label) => (
                <li key={label.id} className="tag">
                  {label.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Link>
    </li>
  )
}
