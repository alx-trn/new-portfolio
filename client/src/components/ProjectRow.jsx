import { useRef } from 'react'
import { Link } from 'react-router'
import Icon from './Icon.jsx'
import { revealSecret } from './secret.js'

/** Une ligne de projet : année (ou vignette) à gauche, titre, résumé et labels à droite. */
// Easter egg : survoler un projet plus de 2,5 s fait apparaître Navi (une fois par visite)
const NAVI_DELAY = 2500

export default function ProjectRow({ project, delay = 0 }) {
  const timer = useRef(null)

  const startNavi = (event) => {
    if (sessionStorage.getItem('portfolio-navi')) return
    const row = event.currentTarget
    timer.current = setTimeout(() => {
      sessionStorage.setItem('portfolio-navi', '1')
      const box = row.getBoundingClientRect()
      const origin = { x: ((box.right - 40) / window.innerWidth) * 100, y: box.top + 10 }
      revealSecret('Hey ! Regarde ! Ce projet mérite le détour.', 'navi', origin)
    }, NAVI_DELAY)
  }

  const stopNavi = () => clearTimeout(timer.current)

  return (
    <li className="project-row reveal" style={{ '--reveal-delay': `${delay}ms` }}>
      <Link
        to={`/projets/${project.id}`}
        className="project-row__link"
        onPointerEnter={startNavi}
        onPointerLeave={stopNavi}
        onClick={stopNavi}
      >
        <div className="project-row__aside">
          {project.coverUrl ? (
            <img className="project-row__thumb" src={project.coverUrl} alt="" loading="lazy" />
          ) : (
            <span className="project-row__year">{project.year ?? '—'}</span>
          )}
        </div>
        <div className="project-row__main">
          <h3 className="project-row__title">
            {project.title}
            <Icon name="arrowUpRight" />
          </h3>
          <p className="project-row__meta">
            {project.category.name}
            {project.coverUrl && project.year ? ` · ${project.year}` : ''}
          </p>
          {project.summary && <p className="project-row__summary">{project.summary}</p>}
        </div>
        {project.skills.length > 0 && (
          <ul className="tag-list">
            {project.skills.map((skill) => (
              <li key={skill.id} className="tag">
                {skill.name}
              </li>
            ))}
          </ul>
        )}
      </Link>
    </li>
  )
}
