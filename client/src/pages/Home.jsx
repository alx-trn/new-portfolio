import { Link, useOutletContext } from 'react-router'
import Icon from '../components/Icon.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import ProjectRow from '../components/ProjectRow.jsx'
import { WaveText } from '../components/Secrets.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useHeartClicks } from '../hooks/useHeartClicks.js'
import { AVAILABILITY, CONTACT_EMAIL, JOB_TITLE, SITE_NAME, TAGLINE } from '../site.js'

// Ordre d'affichage des niveaux de compétence (les autres viennent après).
const LEVELS = ['Avancé', 'Intermédiaire', 'Notions']

function groupByLevel(skills) {
  const groups = new Map()
  for (const skill of skills) {
    const level = skill.level || 'Autres'
    if (!groups.has(level)) groups.set(level, [])
    groups.get(level).push(skill)
  }
  const rank = (level) => (LEVELS.includes(level) ? LEVELS.indexOf(level) : LEVELS.length)
  return [...groups.entries()].sort(([a], [b]) => rank(a) - rank(b))
}

export default function Home() {
  const { data, error, loading, reload } = useOutletContext()
  const onNameClick = useHeartClicks()
  useDocumentTitle('')

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { profile, skills, latestProjects, projectCount } = data
  const name = profile.fullName?.toLowerCase() || SITE_NAME

  return (
    <div className="home container">
      <section className="intro" aria-labelledby="intro-name">
        <h1 className="intro__name" id="intro-name" onClick={onNameClick}>
          <WaveText text={name} />
        </h1>
        <p className="intro__role">{JOB_TITLE}</p>
        <p className="intro__text">{TAGLINE}</p>
        <p className="intro__status">{AVAILABILITY}</p>
        <ul className="intro__links">
          {profile.hasCv && (
            <li>
              <a className="text-link" href="/api/cv?download=1" download>
                Télécharger le CV <Icon name="download" />
              </a>
            </li>
          )}
          {profile.githubUrl && (
            <li>
              <a className="text-link" href={profile.githubUrl} target="_blank" rel="noreferrer">
                GitHub <Icon name="arrowUpRight" />
              </a>
            </li>
          )}
          {profile.linkedinUrl && (
            <li>
              <a className="text-link" href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                LinkedIn <Icon name="arrowUpRight" />
              </a>
            </li>
          )}
          <li>
            <a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </li>
        </ul>
      </section>

      <section id="a-propos" className="block">
        <h2 className="block__title">
          <span className="block__index">01</span> À propos
        </h2>
        {profile.about ? (
          <Paragraphs text={profile.about} className="block__about" />
        ) : (
          <p className="muted">Présentation à venir.</p>
        )}
      </section>

      {latestProjects.length > 0 && (
        <section id="projets" className="block">
          <h2 className="block__title">
            <span className="block__index">02</span> Projets
          </h2>
          <ul className="project-list">
            {latestProjects.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </ul>
          {projectCount > latestProjects.length && (
            <Link to="/projets" className="text-link block__more">
              Voir les {projectCount} projets <Icon name="arrowRight" />
            </Link>
          )}
        </section>
      )}

      {skills.length > 0 && (
        <section id="competences" className="block">
          <h2 className="block__title">
            <span className="block__index">03</span> Compétences
          </h2>
          <dl className="skills">
            {groupByLevel(skills).map(([level, items]) => (
              <div key={level} className="skills__row">
                <dt>{level}</dt>
                <dd>
                  <ul className="tag-list">
                    {items.map((skill) => (
                      <li key={skill.id} className="tag">
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section id="contact" className="block">
        <h2 className="block__title">
          <span className="block__index">04</span> Contact
        </h2>
        <p className="block__contact">
          Une offre de stage, un projet ou une simple question ? Écrivez-moi à{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou passez par le{' '}
          <Link to="/contact">formulaire de contact</Link>. Je réponds rapidement.
        </p>
      </section>
    </div>
  )
}
