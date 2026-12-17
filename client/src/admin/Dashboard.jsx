import { useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useApi } from '../hooks/useApi.js'
import { formatDate } from './upload.js'

const CARDS = [
  { key: 'projects', label: 'Projets', to: '/admin/projets' },
  { key: 'categories', label: 'Catégories', to: '/admin/categories' },
  { key: 'labels', label: 'Labels', to: '/admin/labels' },
  { key: 'skills', label: 'Compétences', to: '/admin/competences' },
  { key: 'images', label: 'Images', to: '/admin/images' },
  { key: 'messages', label: 'Messages reçus', to: '/admin/messages' },
]

export default function Dashboard() {
  useDocumentTitle('Tableau de bord')
  const { data, error, reload } = useOutletContext()

  if (error) return <ErrorState error={error} onRetry={reload} />
  // Juste après la connexion, les compteurs ne sont pas encore chargés.
  if (!data) return <Loading />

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
                  <th>E-mail</th>
                  <th>Reçu le</th>
                </tr>
              </thead>
              <tbody>
                {data.latestMessages.map((message) => (
                  <tr key={message.id}>
                    <td>{message.name}</td>
                    <td>{message.email}</td>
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
      <MailPanel />
    </>
  )
}

const PROVIDERS = { smtp: 'SMTP (Gmail)', resend: 'Resend' }

/** État de l'envoi des messages de contact par e-mail, avec un bouton de test. */
function MailPanel() {
  const { data } = useApi('/admin/mail')
  const [status, setStatus] = useState(null)
  const [sending, setSending] = useState(false)

  const sendTest = async () => {
    setSending(true)
    setStatus(null)
    try {
      const result = await api('/admin/mail/test', { method: 'POST' })
      setStatus({ type: 'success', text: `E-mail de test envoyé à ${result.to}. Vérifiez votre boîte de réception (et les spams).` })
    } catch (error) {
      setStatus({ type: 'error', text: error.message })
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="admin__panel">
      <h2>E-mails de contact</h2>
      {data &&
        (data.provider ? (
          <p className="muted" style={{ marginBottom: 16 }}>
            Envoi actif via <strong>{PROVIDERS[data.provider]}</strong> : les messages du formulaire arrivent à{' '}
            <strong>{data.to}</strong>.
          </p>
        ) : (
          <p className="muted" style={{ marginBottom: 16 }}>
            Envoi désactivé : les messages restent visibles ici, mais ne sont pas envoyés par e-mail. Renseignez
            CONTACT_TO, SMTP_USER et SMTP_PASS dans <code>server/.env</code> (voir le README), puis redémarrez le serveur.
          </p>
        ))}
      {status && (
        <p className={`alert alert--${status.type}`} role="status" style={{ marginBottom: 16 }}>
          {status.text}
        </p>
      )}
      <button type="button" className="button" onClick={sendTest} disabled={sending || !data?.provider}>
        {sending ? 'Envoi…' : 'Envoyer un e-mail de test'}
      </button>
    </section>
  )
}
