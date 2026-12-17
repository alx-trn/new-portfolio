import { useState } from 'react'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatDate } from './upload.js'

export default function AdminMessages() {
  useDocumentTitle('Messages')
  const { data, error, loading, reload } = useApi('/admin/messages')
  const [openId, setOpenId] = useState(null)

  const toggle = (message) => setOpenId((current) => (current === message.id ? null : message.id))

  const remove = async (message) => {
    if (!window.confirm(`Supprimer le message de ${message.name} ?`)) return
    await api(`/admin/messages/${message.id}`, { method: 'DELETE' })
    reload()
  }

  return (
    <>
      <header className="admin__header">
        <h1>Messages</h1>
      </header>
      <section className="admin__panel">
        {loading && !data && <Loading />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {data &&
          (data.length === 0 ? (
            <p className="muted">Aucun message reçu pour le moment.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>De</th>
                    <th>Reçu le</th>
                    <th>
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((message) => (
                    <MessageRow
                      key={message.id}
                      message={message}
                      open={openId === message.id}
                      onToggle={() => toggle(message)}
                      onDelete={() => remove(message)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          ))}
      </section>
    </>
  )
}

function MessageRow({ message, open, onToggle, onDelete }) {
  return (
    <>
      <tr>
        <td>
          {message.name}
          <br />
          <a className="muted" href={`mailto:${message.email}`}>
            {message.email}
          </a>
        </td>
        <td>{formatDate(message.createdAt)}</td>
        <td>
          <div className="table__actions">
            <button type="button" className="button button--small" aria-expanded={open} onClick={onToggle}>
              {open ? 'Fermer' : 'Lire'}
            </button>
            <button type="button" className="button button--small button--danger" onClick={onDelete}>
              Supprimer
            </button>
          </div>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={3}>
            <div className="message">
              <p className="message__body">{message.body}</p>
              <p>
                <a
                  className="button button--small button--primary"
                  href={`mailto:${message.email}?subject=${encodeURIComponent('Re: votre message')}`}
                >
                  Répondre par e-mail
                </a>
              </p>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
