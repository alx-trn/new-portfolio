import { Link } from 'react-router'
import Icon from './Icon.jsx'

/** Une ligne de la liste des projets ; la couverture apparaît au survol. */
export default function ProjectRow({ project, index }) {
  const technologies = project.labels.map((label) => label.name)

  return (
    <li className="project-row reveal">
      <Link to={`/projets/${project.id}`} className="project-row__link">
        <span className="project-row__index">{String(index + 1).padStart(2, '0')}</span>
        <span className="project-row__main">
          <span className="project-row__title">{project.title}</span>
          {project.summary && <span className="project-row__summary">{project.summary}</span>}
        </span>
        <span className="project-row__meta">
          <span>{project.category?.name ?? 'Projet'}</span>
          {technologies.length > 0 && <span>{technologies.slice(0, 3).join(' / ')}</span>}
        </span>
        <span className="project-row__year">{project.year ?? ''}</span>
        <span className="project-row__arrow" aria-hidden="true">
          <Icon name="arrowUpRight" />
        </span>
      </Link>
      {project.coverUrl && <img className="project-row__preview" src={project.coverUrl} alt="" loading="lazy" />}
    </li>
  )
}
