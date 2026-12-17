import { Link, useOutletContext } from 'react-router'
import Icon from '../components/Icon.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import { Monogram, WaveText } from '../components/Secrets.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useReveal } from '../hooks/useReveal.js'
import { AVAILABILITY, CONTACT_EMAIL, FACTS, JOB_TITLE, SITE_NAME, TAGLINE } from '../site.js'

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
  const revealRef = useReveal(data)
  const name = data?.profile.fullName?.toLowerCase() || SITE_NAME
  useDocumentTitle(data ? `${name} — portfolio` : '')

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { profile, skills, latestProjects } = data

  return (
    <div ref={revealRef}>
      <section className="hero container" aria-labelledby="hero-name">
        <div className="hero__main">
          <p className="hero__badge">
            <span className="hero__pulse" aria-hidden="true" />
            {AVAILABILITY}
          </p>
          <h1 className="hero__name" id="hero-name">
            <WaveText text={name} />
          </h1>
          <p className="hero__role">{JOB_TITLE}</p>
          <p className="hero__tagline">{TAGLINE}</p>
          <div className="hero__actions">
            <Link to="/projets" className="button button--primary">
              Voir mes projets <Icon name="arrowRight" />
            </Link>
            {profile.hasCv && (
              <a className="button" href="/api/cv?download=1" download>
                <Icon name="download" /> Télécharger le CV
              </a>
            )}
          </div>
          <ul className="hero__links">
            {profile.githubUrl && (
              <li>
                <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                  <Icon name="github" /> GitHub
                </a>
              </li>
            )}
            {profile.linkedinUrl && (
              <li>
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                  <Icon name="linkedin" /> LinkedIn
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`}>
                <Icon name="mail" /> {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
        </div>

        <aside className="profile-card" aria-label="En bref">
          <div className="profile-card__identity">
            <Monogram avatarUrl={profile.avatarUrl} />
            <div>
              <p className="profile-card__name">{name}</p>
              <p className="profile-card__role">{JOB_TITLE}</p>
            </div>
          </div>
          <dl className="profile-card__facts">
            {FACTS.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      {profile.about && (
        <section className="section container" id="a-propos">
          <SectionHead eyebrow="À propos" title="Qui suis-je ?" />
          <div className="about reveal">
            <Paragraphs text={profile.about} className="about__text" />
          </div>
        </section>
      )}

      {latestProjects.length > 0 && (
        <section className="section container" id="projets">
          <SectionHead eyebrow="Projets" title="Réalisations récentes">
            <Link to="/projets" className="text-link">
              Tous les projets <Icon name="arrowUpRight" />
            </Link>
          </SectionHead>
          <ul className="project-grid">
            {latestProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} style={{ '--reveal-delay': `${index * 80}ms` }} />
            ))}
          </ul>
        </section>
      )}

      {skills.length > 0 && (
        <section className="section container" id="competences">
          <SectionHead eyebrow="Compétences" title="Ce que je sais faire" />
          <div className="skills">
            {groupByLevel(skills).map(([level, items], index) => (
              <div key={level} className="skills__group reveal" style={{ '--reveal-delay': `${index * 80}ms` }}>
                <h3 className="skills__level">{level}</h3>
                <ul className="tag-list">
                  {items.map((skill) => (
                    <li key={skill.id} className="skill-chip">
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section container">
        <div className="cta reveal">
          <div>
            <p className="section-head__eyebrow">Contact</p>
            <h2 className="cta__title">Un stage, un projet, une question ?</h2>
            <p className="cta__text">
              Écrivez-moi à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou via le formulaire : je réponds rapidement.
            </p>
          </div>
          <Link to="/contact" className="button button--primary">
            Écrire un message <Icon name="arrowRight" />
          </Link>
        </div>
      </section>
    </div>
  )
}
