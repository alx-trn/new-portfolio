import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import Icon from '../components/Icon.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import ProjectRow from '../components/ProjectRow.jsx'
import { WaveText } from '../components/Secrets.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useHeartClicks } from '../hooks/useHeartClicks.js'
import { AVAILABILITY, CONTACT_EMAIL, JOB_TITLE, SITE_NAME, TAGLINE } from '../site.js'

const SECTIONS = [
  { id: 'a-propos', label: 'À propos' },
  { id: 'projets', label: 'Projets' },
  { id: 'competences', label: 'Compétences' },
  { id: 'contact', label: 'Contact' },
]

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

/** Section actuellement à l'écran, pour surligner le sommaire. */
function useActiveSection(ready) {
  const [active, setActive] = useState(SECTIONS[0].id)
  useEffect(() => {
    if (!ready || !('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (visible.length > 0) setActive(visible[0].target.id)
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    SECTIONS.forEach(({ id }) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [ready])
  return active
}

export default function Home() {
  const { data, error, loading, reload } = useOutletContext()
  const onNameClick = useHeartClicks()
  const active = useActiveSection(Boolean(data))
  useDocumentTitle('')

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { profile, skills, latestProjects, projectCount } = data
  const name = profile.fullName?.toLowerCase() || SITE_NAME

  return (
    <div className="home container">
      <header className="home__intro">
        <h1 className="home__name" onClick={onNameClick}>
          <WaveText text={name} />
        </h1>
        <p className="home__role">{JOB_TITLE}</p>
        <p className="home__tagline">{TAGLINE}</p>
        <p className="home__status">{AVAILABILITY}</p>

        <nav className="home__toc" aria-label="Sur cette page">
          <ul>
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className={active === section.id ? 'is-active' : undefined}>
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="home__actions">
          {profile.hasCv && (
            <a className="button button--primary" href="/api/cv?download=1" download>
              <Icon name="download" /> Télécharger le CV
            </a>
          )}
          <Link to="/contact" className="button">
            Me contacter
          </Link>
        </div>

        <ul className="home__socials">
          {profile.githubUrl && (
            <li>
              <a href={profile.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub">
                <Icon name="github" />
              </a>
            </li>
          )}
          {profile.linkedinUrl && (
            <li>
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <Icon name="linkedin" />
              </a>
            </li>
          )}
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`} aria-label={`E-mail : ${CONTACT_EMAIL}`}>
              <Icon name="mail" />
            </a>
          </li>
        </ul>
      </header>

      <div className="home__content">
        <section id="a-propos" className="home__section" aria-label="À propos">
          <h2 className="home__heading">À propos</h2>
          {profile.about ? (
            <Paragraphs text={profile.about} className="home__about" />
          ) : (
            <p className="muted">Présentation à venir.</p>
          )}
        </section>

        {latestProjects.length > 0 && (
          <section id="projets" className="home__section" aria-label="Projets">
            <h2 className="home__heading">Projets</h2>
            <ul className="project-list">
              {latestProjects.map((project) => (
                <ProjectRow key={project.id} project={project} />
              ))}
            </ul>
            {projectCount > latestProjects.length && (
              <Link to="/projets" className="text-link home__more">
                Voir les {projectCount} projets <Icon name="arrowRight" />
              </Link>
            )}
          </section>
        )}

        {skills.length > 0 && (
          <section id="competences" className="home__section" aria-label="Compétences">
            <h2 className="home__heading">Compétences</h2>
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

        <section id="contact" className="home__section" aria-label="Contact">
          <h2 className="home__heading">Contact</h2>
          <p className="home__contact">
            Une offre de stage, un projet ou une simple question ? Écrivez-moi à{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou passez par le{' '}
            <Link to="/contact">formulaire de contact</Link>. Je réponds rapidement.
          </p>
        </section>
      </div>
    </div>
  )
}
