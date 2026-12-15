import { Link, useOutletContext } from 'react-router'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatDate } from './upload.js'

const CARDS = [
  { key: 'projects', label: 'Projets', to: '/admin/projets' },
  { key: 'categories', label: 'Catégories', to: '/admin/categories' },
  { key: 'labels', label: 'Labels', to: '/admin/labels' },
  { key: 'skills', label: 'Compétences', to: '/admin/competences' },
  { key: 'images', label: 'Images', to: '/admin/images' },
  { key: 'activities', label: 'Étapes du parcours', to: '/admin/activites' },
  { key: 'unreadMessages', label: 'Messages non lus', to: '/admin/messages' },
]

export default function Dashboard() {
  useDocumentTitle('Tableau de bord')
  const { data, error, loading, reload } = useOutletContext()

  if (loading && !data) return <Loading />
  if (error) return <ErrorState error={error} onRetry={reload} />

  return (
    <>
      <header className="admin__header">
        <div>
          <p className="eyebrow">Bienvenue</p>
          <h1>Tableau de bord</h1>
        </div>
        <Link to="/admin/projets/nouveau" className="button button--primary">
          Nouveau projet
        </Link>
      </header>

      <div className="stats">
        {CARDS.map((card) => (
          <Link key={card.key} to={card.to} className="stat">
            <span className="stat__value">{data.stats[card.key]}</span>
            <span className="stat__label">{card.label}</span>
          </Link>
        ))}
      </div>

      <section className="admin__panel">
        <h2>Derniers messages</h2>
        {data.latestMessages.length === 0 ? (
          <p className="muted">Aucun message pour le moment.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>De</th>
                  <th>Sujet</th>
                  <th>Reçu le</th>
                </tr>
              </thead>
              <tbody>
                {data.latestMessages.map((message) => (
                  <tr key={message.id} className={message.isRead ? '' : 'is-unread'}>
                    <td>{message.name}</td>
                    <td>{message.subject || '—'}</td>
                    <td>{formatDate(message.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p style={{ marginTop: 16 }}>
          <Link to="/admin/messages" className="text-link">
            Voir tous les messages →
          </Link>
        </p>
      </section>
    </>
  )
}
