import { Link } from 'react-router'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export default function AdminProjects() {
  useDocumentTitle('Projets')
  const { data, error, loading, reload } = useApi('/admin/projects')

  const remove = async (project) => {
    if (!window.confirm(`Supprimer le projet « ${project.title} » ? Ses images resteront dans la médiathèque.`)) return
    try {
      await api(`/admin/projects/${project.id}`, { method: 'DELETE' })
      reload()
    } catch (deleteError) {
      window.alert(deleteError.message)
    }
  }

  return (
    <>
      <header className="admin__header">
        <h1>Projets</h1>
        <Link to="/admin/projets/nouveau" className="button button--primary">
          Nouveau projet
        </Link>
      </header>
      <section className="admin__panel">
        {loading && !data && <Loading />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {data &&
          (data.length === 0 ? (
            <p className="muted">Aucun projet. Commencez par en créer un !</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Catégorie</th>
                    <th>Année</th>
                    <th>Statut</th>
                    <th>
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((project) => (
                    <tr key={project.id}>
                      <td>
                        <strong>{project.title}</strong>
                        {project.featured && <span className="pill" style={{ marginLeft: 8 }}>★ En avant</span>}
                      </td>
                      <td>{project.category?.name ?? '—'}</td>
                      <td>{project.year ?? '—'}</td>
                      <td>
                        <span className={`pill${project.published ? ' pill--on' : ''}`}>
                          {project.published ? 'Publié' : 'Brouillon'}
                        </span>
                      </td>
                      <td>
                        <div className="table__actions">
                          {project.published && (
                            <Link to={`/projets/${project.id}`} target="_blank" className="button button--small button--ghost">
                              Voir
                            </Link>
                          )}
                          <Link to={`/admin/projets/${project.id}`} className="button button--small">
                            Modifier
                          </Link>
                          <button type="button" className="button button--small button--danger" onClick={() => remove(project)}>
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
      </section>
    </>
  )
}
