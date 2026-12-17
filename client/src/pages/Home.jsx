import { Link, useOutletContext } from 'react-router'
import Icon from '../components/Icon.jsx'
import Paragraphs from '../components/Paragraphs.jsx'
import QuestCard from '../components/QuestCard.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import Chest from '../components/zelda/Chest.jsx'
import DialogBox from '../components/zelda/DialogBox.jsx'
import Grass from '../components/zelda/Grass.jsx'
import HeartPiece from '../components/zelda/HeartPiece.jsx'
import Hearts from '../components/zelda/Hearts.jsx'
import Ocarina from '../components/zelda/Ocarina.jsx'
import RupeeCounter from '../components/zelda/RupeeCounter.jsx'
import SwordDivider from '../components/zelda/SwordDivider.jsx'
import TriMark from '../components/zelda/TriMark.jsx'
import { SITE_NAME } from '../components/PublicLayout.jsx'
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
  const name = data?.profile.fullName?.toLowerCase() || SITE_NAME
  useDocumentTitle(data?.profile.jobTitle ? `${name} — ${data.profile.jobTitle.toLowerCase()}` : name)

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { profile, skills, activities, featuredProjects, projectCount } = data

  return (
    <div ref={revealRef}>
      <section className="hero container" aria-labelledby="hero-name">
        <TriMark className="hero__emblem" />
        {profile.avatarUrl && <img className="hero__avatar" src={profile.avatarUrl} alt="" />}
        <p className="hero__intro">~ Bienvenue, voyageur ~</p>
        <h1 className="hero__name" id="hero-name">
          {name}
        </h1>
        {profile.jobTitle && <p className="hero__role">{profile.jobTitle}</p>}
        {profile.tagline && <DialogBox key={profile.tagline} speaker={name} text={profile.tagline} />}
        <div className="hero__actions">
          <Link to="/projets" className="button button--primary">
            Voir mes quêtes <Icon name="arrowRight" />
          </Link>
          <Link to="/contact" className="button">
            Me contacter
          </Link>
          <Ocarina />
        </div>
        {projectCount > 0 && <RupeeCounter value={projectCount} label={projectCount > 1 ? 'projets' : 'projet'} />}
        <Grass />
        <p className="hero__hint">Coupez l’herbe… et cherchez les 4 fragments de cœur cachés sur la page.</p>
      </section>

      <SwordDivider />

      {profile.about && (
        <section className="section container" id="a-propos">
          <SectionHead zone="Le village" title="À propos" />
          <div className="about reveal">
            <Paragraphs text={profile.about} />
            <div className="about__links">
              {profile.githubUrl && (
                <a className="button button--small" href={profile.githubUrl} target="_blank" rel="noreferrer">
                  <Icon name="github" /> GitHub
                </a>
              )}
              {profile.linkedinUrl && (
                <a className="button button--small" href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                  <Icon name="linkedin" /> LinkedIn
                </a>
              )}
              {profile.hasCv && (
                <Link className="button button--small" to="/cv">
                  <Icon name="download" /> CV
                </Link>
              )}
              <HeartPiece id="about" />
            </div>
          </div>
        </section>
      )}

      {featuredProjects.length > 0 && (
        <section className="section container" id="projets">
          <SectionHead zone="Le donjon" title="Quêtes accomplies">
            <Link to="/projets" className="text-link">
              Toutes les quêtes <Icon name="arrowRight" />
            </Link>
          </SectionHead>
          <ul className="quest-grid">
            {featuredProjects.map((project, index) => (
              <QuestCard key={project.id} project={project} index={index} style={{ '--reveal-delay': `${index * 90}ms` }} />
            ))}
          </ul>
        </section>
      )}

      {skills.length > 0 && (
        <section className="section container" id="competences">
          <SectionHead zone="L’inventaire" title="Compétences" />
          <div className="inventory">
            {groupSkills(skills).map(([group, items], index) => (
              <div key={group} className="inventory__group reveal" style={{ '--reveal-delay': `${index * 90}ms` }}>
                <h3>{group}</h3>
                <ul className="inventory__list">
                  {items.map((skill) => (
                    <li key={skill.id} className="inventory__item">
                      <span>{skill.name}</span>
                      <Hearts level={skill.level} label={skill.name} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="secret-spot">
            <HeartPiece id="skills" />
          </p>
        </section>
      )}

      {activities.length > 0 && (
        <section className="section container" id="parcours">
          <SectionHead zone="La carte" title="Parcours" />
          <ol className="quest-log">
            {activities.map((activity) => (
              <li key={activity.id} className="quest-log__item reveal">
                {activity.period && <p className="quest-log__period">{activity.period}</p>}
                <h3 className="quest-log__title">{activity.title}</h3>
                {activity.organization && (
                  <p className="quest-log__org">
                    {activity.url ? (
                      <a href={activity.url} target="_blank" rel="noreferrer">
                        {activity.organization} ↗
                      </a>
                    ) : (
                      activity.organization
                    )}
                  </p>
                )}
                {activity.description && <p className="quest-log__desc">{activity.description}</p>}
              </li>
            ))}
          </ol>
          <p className="secret-spot secret-spot--end">
            <HeartPiece id="map" />
          </p>
        </section>
      )}

      <SwordDivider />

      <section className="section container" id="coffre">
        <SectionHead zone="Le trésor" title="C’est dangereux d’y aller seul !" />
        <div className="reveal">
          <Chest reward="Vous avez obtenu la Clé du contact ! Elle ouvre la porte d’une nouvelle aventure… ensemble.">
            <Link to="/contact" className="button button--primary">
              Envoyer un message <Icon name="arrowRight" />
            </Link>
            {profile.email && (
              <a className="button" href={`mailto:${profile.email}`}>
                <Icon name="mail" /> {profile.email}
              </a>
            )}
          </Chest>
        </div>
      </section>
    </div>
  )
}
