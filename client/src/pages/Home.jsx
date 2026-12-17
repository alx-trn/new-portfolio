import { Link, useOutletContext } from 'react-router'
import Icon from '../components/Icon.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import ProjectRow from '../components/ProjectRow.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useReveal } from '../hooks/useReveal.js'
import { JOB_TITLE, SITE_NAME, TAGLINE } from '../site.js'

export default function Home() {
  const { data, error, loading, reload } = useOutletContext()
  const revealRef = useReveal(data)
  const name = data?.profile.fullName?.toLowerCase() || SITE_NAME
  useDocumentTitle(data ? `${name} — ${JOB_TITLE}` : '')

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { profile, skills, latestProjects } = data
  let section = 0

  return (
    <div ref={revealRef}>
      <section className="hero container" aria-labelledby="hero-name">
        <h1 className="hero__name" id="hero-name" aria-label={name}>
          {name.split(' ').map((word, index) => (
            <span key={index} aria-hidden="true" style={{ '--i': index }}>
              {word}
            </span>
          ))}
        </h1>

        <div className="hero__intro">
          <p className="hero__role">
            {profile.avatarUrl && <img className="hero__avatar" src={profile.avatarUrl} alt="" />}
            {JOB_TITLE}
          </p>
          <p className="hero__tagline">{TAGLINE}</p>
          <div className="hero__actions">
            <Link to="/projets" className="button button--primary">
              Voir les projets <Icon name="arrowUpRight" />
            </Link>
            <Link to="/contact" className="button">
              Me contacter
            </Link>
          </div>
        </div>
      </section>

      {profile.about && (
        <section className="section container" id="a-propos">
          <SectionHead index={++section} label="À propos" />
          <div className="about">
            <ul className="about__facts reveal">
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

      {latestProjects.length > 0 && (
        <section className="section container" id="projets">
          <SectionHead index={++section} label="Projets récents">
            <Link to="/projets" className="text-link">
              Tous les projets <Icon name="arrowUpRight" />
            </Link>
          </SectionHead>
          <ol className="project-list">
            {latestProjects.map((project, index) => (
              <ProjectRow key={project.id} project={project} index={index} />
            ))}
          </ol>
        </section>
      )}

      {skills.length > 0 && (
        <section className="section container" id="competences">
          <SectionHead index={++section} label="Compétences" />
          <ul className="skills reveal">
            {skills.map((skill) => (
              <li key={skill.id} className="skill">
                <span className="skill__name">{skill.name}</span>
                {skill.level && <span className="skill__level">{skill.level}</span>}
              </li>
            ))}
          </ul>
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
            <p className="cta__note">Le formulaire arrive directement dans ma boîte mail.</p>
            <Link to="/contact" className="button button--primary">
              Envoyer un message <Icon name="arrowUpRight" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
