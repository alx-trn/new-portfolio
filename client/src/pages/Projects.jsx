import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import ProjectCard from '../components/ProjectCard.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useReveal } from '../hooks/useReveal.js'

export default function Projects() {
  useDocumentTitle('Projets')
  const { data, error, loading, reload } = useApi('/projects')
  const [params, setParams] = useSearchParams()
  const active = params.get('categorie') ?? 'all'

  const projects = useMemo(() => {
    if (!data) return []
    return active === 'all' ? data.projects : data.projects.filter((project) => project.category?.slug === active)
  }, [data, active])

  const revealRef = useReveal(`${active}-${projects.length}`)

  const select = (slug) => setParams(slug === 'all' ? {} : { categorie: slug }, { replace: true })

  return (
    <div className="container" ref={revealRef}>
      <header className="page-head">
        <p className="eyebrow">Réalisations</p>
        <h1>Projets</h1>
        <p>Une sélection de projets personnels, académiques et professionnels.</p>
      </header>

      {loading && !data && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && (
        <>
          <div className="filters" role="group" aria-label="Filtrer par catégorie">
            <button type="button" className="filter-chip" aria-pressed={active === 'all'} onClick={() => select('all')}>
              Tous <span className="count">{data.projects.length}</span>
            </button>
            {data.categories
              .map((category) => ({
                ...category,
                count: data.projects.filter((project) => project.category?.id === category.id).length,
              }))
              .filter((category) => category.count > 0)
              .map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className="filter-chip"
                  aria-pressed={active === category.slug}
                  onClick={() => select(category.slug)}
                >
                  {category.name} <span className="count">{category.count}</span>
                </button>
              ))}
          </div>

          <p className="visually-hidden" aria-live="polite">
            {projects.length} projet{projects.length > 1 ? 's' : ''} affiché{projects.length > 1 ? 's' : ''}
          </p>

          <div className="section" style={{ paddingTop: 40 }}>
            {projects.length === 0 ? (
              <p className="state">Aucun projet dans cette catégorie pour le moment.</p>
            ) : (
              <div className="project-grid">
                {projects.map((project, index) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    style={{ '--reveal-delay': `${(index % 3) * 80}ms` }}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
