import { Link, useOutletContext } from 'react-router'
import Icon from '../components/Icon.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import ProjectRow from '../components/ProjectRow.jsx'
import { WaveText } from '../components/Secrets.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useReveal } from '../hooks/useReveal.js'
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
  const revealRef = useReveal(data)
  useDocumentTitle('')

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { profile, skills, latestProjects, projectCount } = data
  const name = profile.fullName?.toLowerCase() || SITE_NAME

  return (
    <div className="home container" ref={revealRef}>
      <section className="intro" aria-labelledby="intro-name">
        <div className="intro__head">
          <h1 className="intro__name" id="intro-name" onClick={onNameClick}>
            <WaveText text={name} />
          </h1>
          <p className="intro__role">{JOB_TITLE}</p>
        </div>
        <div className="intro__side">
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
        </div>
      </section>

      <section id="a-propos" className="block">
        <BlockTitle index="01" title="À propos" />
        <div className="block__body">
          {profile.about ? (
            <Paragraphs text={profile.about} className="block__about reveal" />
          ) : (
            <p className="muted">Présentation à venir.</p>
          )}
        </div>
      </section>

      {latestProjects.length > 0 && (
        <section id="projets" className="block">
          <BlockTitle index="02" title="Projets" />
          <div className="block__body">
            <ul className="project-list">
              {latestProjects.map((project, index) => (
                <ProjectRow key={project.id} project={project} delay={index * 90} />
              ))}
            </ul>
            {projectCount > latestProjects.length && (
              <Link to="/projets" className="text-link block__more">
                Voir les {projectCount} projets <Icon name="arrowRight" />
              </Link>
            )}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section id="competences" className="block">
          <BlockTitle index="03" title="Compétences" />
          <div className="block__body skills">
            {groupByLevel(skills).map(([level, items], groupIndex) => (
              <div key={level} className="skills__group reveal" style={{ '--reveal-delay': `${groupIndex * 90}ms` }}>
                <h3>{level}</h3>
                <ul>
                  {items.map((skill, index) => (
                    <li key={skill.id} style={{ '--i': index }}>
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="contact" className="block">
        <BlockTitle index="04" title="Contact" />
        <div className="block__body block__contact reveal">
          <p>
            Une offre de stage, un projet ou une simple question ? Écrivez-moi à{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou passez par le{' '}
            <Link to="/contact">formulaire de contact</Link>. Je réponds rapidement.
          </p>
        </div>
      </section>
    </div>
  )
}

/** Titre de section : numéro + intitulé ; le filet se trace à l'apparition. */
function BlockTitle({ index, title }) {
  return (
    <h2 className="block__title reveal">
      <span className="block__index">{index}</span>
      {title}
    </h2>
  )
}
