import { Link } from 'react-router'
import Tag from './Tag.jsx'
import TriMark from './zelda/TriMark.jsx'

/** Carte de projet présentée comme une « quête ». */
export default function QuestCard({ project, index, style }) {
  return (
    <li className="quest-card reveal" style={style}>
      <article className="quest-card__inner">
        <div className="quest-card__media">
          {project.coverUrl ? (
            <img src={project.coverUrl} alt="" loading="lazy" />
          ) : (
            <span className="quest-card__glyph">
              <TriMark />
            </span>
          )}
          <span className="quest-card__sparkle" aria-hidden="true">
            ✦
          </span>
        </div>
        <div className="quest-card__body">
          <p className="quest-card__meta">
            <span>Quête {String(index + 1).padStart(2, '0')}</span>
            {project.year && <span>{project.year}</span>}
          </p>
          <h3 className="quest-card__title">
            <Link to={`/projets/${project.id}`}>{project.title}</Link>
          </h3>
          {project.summary && <p className="quest-card__summary">{project.summary}</p>}
          {project.labels.length > 0 && (
            <ul className="tag-list" aria-label="Technologies">
              {project.labels.map((label) => (
                <Tag key={label.id} label={label} />
              ))}
            </ul>
          )}
        </div>
      </article>
    </li>
  )
}
