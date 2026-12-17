import { Link, useOutletContext } from 'react-router'
import Icon from '../components/Icon.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import ProjectRow from '../components/ProjectRow.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useFitText } from '../hooks/useFitText.js'
import { useReveal } from '../hooks/useReveal.js'

const YEAR = new Date().getFullYear()

function groupSkills(skills) {
  const groups = new Map()
  for (const skill of skills) {
    if (!groups.has(skill.group)) groups.set(skill.group, [])
    groups.get(skill.group).push(skill)
  }
  return [...groups.entries()]
}

export default function Home() {
  const { data, error, loading, reload } = useOutletContext()
  const revealRef = useReveal(data)
  const name = data?.profile.fullName?.toLowerCase() || 'portfolio'
  const nameRef = useFitText(data ? name : null)
  useDocumentTitle(data ? `${name}${data.profile.jobTitle ? ` — ${data.profile.jobTitle.toLowerCase()}` : ''}` : '')

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { profile, skills, activities, featuredProjects } = data
  let section = 0

  return (
    <div ref={revealRef}>
      <section className="hero" aria-labelledby="hero-name">
        <div className="hero__meta container">
          <span className="dot">Disponible</span>
          {profile.location && <span>Basé en {profile.location}</span>}
          <span>Portfolio — {YEAR}</span>
        </div>

        {/* Le nom occupe toute la largeur de l'écran (taille calculée par useFitText). */}
        <div className="hero__name-wrap">
          <h1 className="hero__name" id="hero-name" aria-label={name} ref={nameRef}>
            {name.split(' ').map((word, index, words) => (
              <span key={index} style={{ '--i': index }} aria-hidden="true">
                {word}
                {index < words.length - 1 ? '\u00a0' : ''}
              </span>
            ))}
          </h1>
        </div>

        <div className="hero__bottom container">
          {profile.jobTitle && (
            <p className="hero__role">
              {profile.avatarUrl && <img className="hero__avatar" src={profile.avatarUrl} alt="" />}
              {profile.jobTitle.toLowerCase()}
            </p>
          )}
          <div className="hero__intro">
            {profile.tagline && <p>{profile.tagline}</p>}
            <div className="hero__actions">
              <Link to="/projets" className="button button--primary">
                Voir les projets <Icon name="arrowUpRight" />
              </Link>
              <Link to="/contact" className="button">
                Me contacter
              </Link>
            </div>
          </div>
        </div>
      </section>

      {profile.about && (
        <section className="section container" id="a-propos">
          <SectionHead index={++section} label="À propos" />
          <div className="about">
            <ul className="about__facts reveal">
              {profile.location && (
                <li>
                  <span>Localisation</span>
                  <span>{profile.location}</span>
                </li>
              )}
              {profile.email && (
                <li>
                  <span>E-mail</span>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </li>
              )}
              {profile.githubUrl && (
                <li>
                  <span>GitHub</span>
                  <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                    Voir le profil ↗
                  </a>
                </li>
              )}
              {profile.linkedinUrl && (
                <li>
                  <span>LinkedIn</span>
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                    Voir le profil ↗
                  </a>
                </li>
              )}
              {profile.hasCv && (
                <li>
                  <span>CV</span>
                  <Link to="/cv">Consulter ↗</Link>
                </li>
              )}
            </ul>
            <Paragraphs text={profile.about} className="about__statement reveal" />
          </div>
        </section>
      )}

      {featuredProjects.length > 0 && (
        <section className="section container" id="projets">
          <SectionHead index={++section} label="Projets sélectionnés">
            <Link to="/projets" className="text-link">
              Tous les projets <Icon name="arrowUpRight" />
            </Link>
          </SectionHead>
          <ol className="project-list">
            {featuredProjects.map((project, index) => (
              <ProjectRow key={project.id} project={project} index={index} />
            ))}
          </ol>
        </section>
      )}

      {skills.length > 0 && (
        <section className="section container" id="competences">
          <SectionHead index={++section} label="Compétences" />
          <div className="skills">
            {groupSkills(skills).map(([group, items], index) => (
              <div key={group} className="skills__group reveal" style={{ '--reveal-delay': `${index * 90}ms` }}>
                <h3>{group.toLowerCase()}</h3>
                <ul className="skills__list">
                  {items.map((skill) => (
                    <li key={skill.id} className="skill">
                      <div className="skill__head">
                        <span>{skill.name}</span>
                        <span>{skill.level}%</span>
                      </div>
                      <div
                        className="skill__bar"
                        role="meter"
                        aria-label={skill.name}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={skill.level}
                      >
                        <span style={{ '--level': `${skill.level}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {activities.length > 0 && (
        <section className="section container" id="parcours">
          <SectionHead index={++section} label="Parcours" />
          <ol className="timeline">
            {activities.map((activity) => (
              <li key={activity.id} className="timeline__item reveal">
                <p className="timeline__period">{activity.period}</p>
                <div>
                  <h3 className="timeline__title">{activity.title}</h3>
                  {activity.organization && (
                    <p className="timeline__org">
                      {activity.url ? (
                        <a href={activity.url} target="_blank" rel="noreferrer">
                          {activity.organization} ↗
                        </a>
                      ) : (
                        activity.organization
                      )}
                    </p>
                  )}
                </div>
                {activity.description && <p className="timeline__desc">{activity.description}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="section container">
        <SectionHead index={++section} label="Contact" />
        <div className="cta reveal">
          <p className="cta__title">
            un projet ?<br />
            <Link to="/contact">
              <em>écrivons-nous.</em>
            </Link>
          </p>
          <div className="cta__row">
            {profile.email ? (
              <a className="cta__mail text-link" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            ) : (
              <span />
            )}
            <Link to="/contact" className="button button--primary">
              Envoyer un message <Icon name="arrowUpRight" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
