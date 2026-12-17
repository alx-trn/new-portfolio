import { Link, useOutletContext } from 'react-router'
import { Fragment, useEffect, useRef } from 'react'
import Counter from '../components/Counter.jsx'
import Icon from '../components/Icon.jsx'
import MajoraMask from '../components/MajoraMask.jsx'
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
  const introRef = useRef(null)

  // Parallaxe : le haut de page glisse plus lentement et s'estompe au défilement
  useEffect(() => {
    const intro = introRef.current
    if (!intro || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const offset = Math.min(window.scrollY, 700)
        intro.style.setProperty('--parallax', `${offset * 0.28}px`)
        intro.style.setProperty('--fade', `${Math.max(0, 1 - offset / 650)}`)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [data])
  useDocumentTitle('')

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { profile, skills, latestProjects, projectCount } = data
  const name = profile.fullName?.toLowerCase() || SITE_NAME

  return (
    <div className="home container" ref={revealRef}>
      <section className="intro" aria-labelledby="intro-name" ref={introRef}>
        <h1 className="intro__name" id="intro-name" onClick={onNameClick}>
          <WaveText text={name} />
          {/* Le masque de Majora sert de point final au nom (accès à l'administration) */}
          <MajoraMask variant="dot" />
        </h1>
        <div className="intro__grid">
          <div className="intro__left">
            <p className="intro__role">{JOB_TITLE}</p>
            <p className="intro__text">{TAGLINE}</p>
            <p className="intro__status">{AVAILABILITY}</p>
          </div>
          <div className="intro__right">
            <dl className="intro__stats">
              <div>
                <dt>Projets</dt>
                <dd>
                  <Counter value={projectCount} />
                </dd>
              </div>
              <div>
                <dt>Compétences</dt>
                <dd>
                  <Counter value={skills.length} />
                </dd>
              </div>
            </dl>
            <ul className="intro__links">
              {profile.hasCv && (
                <li>
                  <a className="text-link text-link--icon" href="/api/cv?download=1" download>
                    <Icon name="download" /> Télécharger le CV
                  </a>
                </li>
              )}
              {profile.githubUrl && (
                <li>
                  <a className="text-link text-link--icon" href={profile.githubUrl} target="_blank" rel="noreferrer">
                    <Icon name="github" /> GitHub
                  </a>
                </li>
              )}
              {profile.linkedinUrl && (
                <li>
                  <a className="text-link text-link--icon" href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                    <Icon name="linkedin" /> LinkedIn
                  </a>
                </li>
              )}
              <li>
                <a className="text-link text-link--icon" href={`mailto:${CONTACT_EMAIL}`}>
                  <Icon name="mail" /> {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id="a-propos" className="block">
        <BlockTitle index="01" title="À propos" subtitle="Qui je suis et ce que je recherche." />
        <div className="block__body">
          {profile.about ? (
            <About text={profile.about} />
          ) : (
            <p className="muted">Présentation à venir.</p>
          )}
        </div>
      </section>

      {latestProjects.length > 0 && (
        <section id="projets" className="block">
          <BlockTitle index="02" title="Projets" subtitle="Une sélection de mes réalisations les plus récentes." />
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
          <BlockTitle index="03" title="Compétences" subtitle="Les outils que j’utilise, classés par niveau de maîtrise." />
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
        <BlockTitle index="04" title="Contact" subtitle="Une offre de stage, un projet, une question ?" />
        <div className="block__body block__contact reveal">
          <p className="block__contact-text">
            Je suis à la recherche d’un stage de 4 mois à partir d’avril 2027. Le plus simple pour me joindre : un e-mail,
            je réponds rapidement.
          </p>
          <a className="block__email" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL} <Icon name="arrowUpRight" />
          </a>
          <ul className="block__contact-links">
            <li>
              <Link to="/contact" className="text-link text-link--icon">
                <Icon name="message" /> Formulaire de contact
              </Link>
            </li>
            {profile.linkedinUrl && (
              <li>
                <a className="text-link text-link--icon" href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                  <Icon name="linkedin" /> LinkedIn
                </a>
              </li>
            )}
            {profile.githubUrl && (
              <li>
                <a className="text-link text-link--icon" href={profile.githubUrl} target="_blank" rel="noreferrer">
                  <Icon name="github" /> GitHub
                </a>
              </li>
            )}
            {profile.hasCv && (
              <li>
                <a className="text-link text-link--icon" href="/api/cv?download=1" download>
                  <Icon name="download" /> CV
                </a>
              </li>
            )}
          </ul>
        </div>
      </section>
    </div>
  )
}

/** À propos : la première phrase se dévoile mot à mot, le reste apparaît ensuite. */
function About({ text }) {
  const [first, ...rest] = String(text).split(/\n\s*\n/)
  return (
    <div className="block__about">
      <p className="words reveal">
        {first.split(/\s+/).map((word, index) => (
          <Fragment key={index}>
            <span style={{ '--w': index }}>{word}</span>{' '}
          </Fragment>
        ))}
      </p>
      {rest.length > 0 && <Paragraphs text={rest.join('\n\n')} className="block__about-rest reveal" />}
    </div>
  )
}

/** Titre de section : numéro, intitulé et courte phrase d'introduction. */
function BlockTitle({ index, title, subtitle }) {
  return (
    <div className="block__head reveal">
      <h2 className="block__title">
        <span className="block__index">{index}</span>
        {title}
      </h2>
      {subtitle && <p className="block__subtitle">{subtitle}</p>}
    </div>
  )
}
