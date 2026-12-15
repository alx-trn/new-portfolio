import { useState } from 'react'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatDate } from './upload.js'

export default function AdminMessages() {
  useDocumentTitle('Messages')
  const { data, error, loading, reload, setData } = useApi('/admin/messages')
  const [openId, setOpenId] = useState(null)

  const setRead = async (message, isRead) => {
    await api(`/admin/messages/${message.id}`, { method: 'PUT', body: { isRead } })
    setData((list) => list.map((item) => (item.id === message.id ? { ...item, isRead } : item)))
  }

  const toggle = (message) => {
    setOpenId((current) => (current === message.id ? null : message.id))
    if (!message.isRead) setRead(message, true)
  }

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
                    <th>Sujet</th>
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
                      onUnread={() => setRead(message, false)}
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

function MessageRow({ message, open, onToggle, onUnread, onDelete }) {
  return (
    <>
      <tr className={message.isRead ? '' : 'is-unread'}>
        <td>
          {message.name}
          <br />
          <a className="muted" href={`mailto:${message.email}`}>
            {message.email}
          </a>
        </td>
        <td>{message.subject || '—'}</td>
        <td>{formatDate(message.createdAt)}</td>
        <td>
          <div className="table__actions">
            <button type="button" className="button button--small" aria-expanded={open} onClick={onToggle}>
              {open ? 'Fermer' : 'Lire'}
            </button>
            {message.isRead && (
              <button type="button" className="button button--small button--ghost" onClick={onUnread}>
                Non lu
              </button>
            )}
            <button type="button" className="button button--small button--danger" onClick={onDelete}>
              Supprimer
            </button>
          </div>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={4}>
            <div className="message">
              <p className="message__body">{message.body}</p>
              <p>
                <a
                  className="button button--small button--primary"
                  href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject || 'Votre message'}`)}`}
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
