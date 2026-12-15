import { Link, useOutletContext } from 'react-router'
import Icon from '../components/Icon.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useReveal } from '../hooks/useReveal.js'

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
  useDocumentTitle(data?.profile.fullName ? `${data.profile.fullName} — ${data.profile.jobTitle}` : '')

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { profile, skills, activities, featuredProjects } = data
  const [firstName, ...lastNames] = (profile.fullName || 'Bonjour').split(' ')

  return (
    <div ref={revealRef}>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__content">
            <p className="hero__status">Disponible pour de nouveaux projets</p>
            <h1 className="hero__title">
              {firstName} <span className="accent">{lastNames.join(' ')}</span>
            </h1>
            {profile.jobTitle && <p className="eyebrow">{profile.jobTitle}</p>}
            {profile.tagline && <p className="hero__tagline">{profile.tagline}</p>}
            <div className="hero__actions">
              <Link to="/projets" className="button button--primary">
                Voir mes projets <Icon name="arrowRight" />
              </Link>
              <Link to="/contact" className="button">
                Me contacter
              </Link>
            </div>
          </div>
          <div className="hero__visual">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={`Portrait de ${profile.fullName}`} />
            ) : (
              <div className="hero__monogram" aria-hidden="true">
                {(profile.fullName || 'P')
                  .split(' ')
                  .map((part) => part.charAt(0))
                  .slice(0, 2)
                  .join('')}
              </div>
            )}
          </div>
        </div>
      </section>

      {profile.about && (
        <section className="section" id="a-propos">
          <div className="container about">
            <div className="section__head reveal">
              <p className="eyebrow">À propos</p>
              <h2>Qui suis-je ?</h2>
              <Paragraphs text={profile.about} />
            </div>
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
          </div>
        </section>
      )}

      {featuredProjects.length > 0 && (
        <section className="section" id="projets">
          <div className="container">
            <div className="section__head section__head--split reveal">
              <div>
                <p className="eyebrow">Sélection</p>
                <h2>Projets récents</h2>
              </div>
              <Link to="/projets" className="text-link">
                Tous les projets <Icon name="arrowRight" />
              </Link>
            </div>
            <div className="project-grid">
              {featuredProjects.map((project, index) => (
                <ProjectCard key={project.id} project={project} style={{ '--reveal-delay': `${index * 80}ms` }} />
              ))}
            </div>
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="section" id="competences">
          <div className="container">
            <div className="section__head reveal">
              <p className="eyebrow">Savoir-faire</p>
              <h2>Compétences</h2>
            </div>
            <div className="skills">
              {groupSkills(skills).map(([group, items], index) => (
                <div key={group} className="skills__group reveal" style={{ '--reveal-delay': `${index * 80}ms` }}>
                  <h3>{group}</h3>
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
          </div>
        </section>
      )}

      {activities.length > 0 && (
        <section className="section" id="parcours">
          <div className="container">
            <div className="section__head reveal">
              <p className="eyebrow">Parcours</p>
              <h2>Expériences &amp; formations</h2>
            </div>
            <ol className="timeline">
              {activities.map((activity) => (
                <li key={activity.id} className="timeline__item reveal">
                  <p className="timeline__period">{activity.period}</p>
                  <div className="timeline__body">
                    <h3 className="timeline__title">{activity.title}</h3>
                    {activity.organization && (
                      <p className="timeline__org">
                        {activity.url ? (
                          <a href={activity.url} target="_blank" rel="noreferrer">
                            {activity.organization}
                          </a>
                        ) : (
                          activity.organization
                        )}
                      </p>
                    )}
                    {activity.description && <p>{activity.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="cta reveal">
            <p className="eyebrow">Contact</p>
            <h2>Un projet en tête ?</h2>
            <p>Discutons-en : je réponds généralement sous 48 heures.</p>
            <Link to="/contact" className="button button--primary">
              Écrire un message <Icon name="arrowRight" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
