import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import ProjectRow from '../components/ProjectRow.jsx'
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
    return active === 'all' ? data.projects : data.projects.filter((project) => String(project.category?.id) === active)
  }, [data, active])

  const revealRef = useReveal(`${active}-${projects.length}`)
  const select = (value) => setParams(value === 'all' ? {} : { categorie: value }, { replace: true })

  return (
    <div className="container" ref={revealRef}>
      <header className="page-head">
        <div className="page-head__top">
          <span>Index des projets</span>
          {data && <span>{String(data.projects.length).padStart(2, '0')} projets</span>}
        </div>
        <h1>projets</h1>
        <p>Projets personnels, académiques et professionnels — du prototype à la mise en ligne.</p>
      </header>

      {loading && !data && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && (
        <>
          <div className="filters" role="group" aria-label="Filtrer par catégorie" style={{ marginBottom: 32 }}>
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
                  aria-pressed={active === String(category.id)}
                  onClick={() => select(String(category.id))}
                >
                  {category.name} <span className="count">{category.count}</span>
                </button>
              ))}
          </div>

          <p className="visually-hidden" aria-live="polite">
            {projects.length} projet{projects.length > 1 ? 's' : ''} affiché{projects.length > 1 ? 's' : ''}
          </p>

          {projects.length === 0 ? (
            <p className="state">Aucun projet dans cette catégorie pour le moment.</p>
          ) : (
            <ol className="project-list">
              {projects.map((project, index) => (
                <ProjectRow key={project.id} project={project} index={index} />
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  )
}
