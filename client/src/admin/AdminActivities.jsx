import { useState } from 'react'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import Field from './Field.jsx'

let nextKey = 0
const withKey = (activity) => ({ ...activity, key: activity.id ? `id-${activity.id}` : `new-${nextKey++}` })
const blank = () => withKey({ title: '', organization: '', period: '', description: '', url: '' })

export default function AdminActivities() {
  useDocumentTitle('Parcours')
  const { data, error, reload } = useApi('/admin/activities')

  if (error) return <ErrorState error={error} onRetry={reload} />
  if (!data) return <Loading />
  return <ActivitiesEditor initial={data} />
}

function ActivitiesEditor({ initial }) {
  const [items, setItems] = useState(() => initial.map(withKey))
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const update = (index, name, value) =>
    setItems((list) => list.map((item, itemIndex) => (itemIndex === index ? { ...item, [name]: value } : item)))

  const move = (index, delta) =>
    setItems((list) => {
      const target = index + delta
      if (target < 0 || target >= list.length) return list
      const copy = [...list]
      ;[copy[index], copy[target]] = [copy[target], copy[index]]
      return copy
    })

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const saved = await api('/admin/activities', {
        method: 'PUT',
        body: {
          activities: items.map(({ title, organization, period, description, url }) => ({
            title, organization, period, description, url,
          })),
        },
      })
      setItems(saved.map(withKey))
      setMessage({ type: 'success', text: 'Parcours enregistré.' })
    } catch (saveError) {
      setMessage({ type: 'error', text: saveError.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <header className="admin__header">
        <h1>Parcours</h1>
        <button type="button" className="button" onClick={() => setItems((list) => [...list, blank()])}>
          Ajouter une étape
        </button>
      </header>
      <form className="form" onSubmit={save}>
        <section className="admin__panel">
          <p className="muted" style={{ marginBottom: 20 }}>
            Expériences, formations, associations… affichées dans cet ordre sur la page d’accueil.
          </p>
          {items.length === 0 && <p className="muted">Aucune étape pour le moment.</p>}
          <div className="activity-editor">
            {items.map((item, index) => (
              <fieldset key={item.key} className="activity-editor__item">
                <legend className="visually-hidden">Étape {index + 1}</legend>
                <div className="activity-editor__head">
                  <span>Étape {index + 1}</span>
                  <div className="table__actions">
                    <button type="button" className="button button--small" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Monter">
                      ↑
                    </button>
                    <button
                      type="button"
                      className="button button--small"
                      onClick={() => move(index, 1)}
                      disabled={index === items.length - 1}
                      aria-label="Descendre"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="button button--small button--danger"
                      onClick={() => setItems((list) => list.filter((_, itemIndex) => itemIndex !== index))}
                    >
                      Retirer
                    </button>
                  </div>
                </div>
                <div className="form__row">
                  <Field label="Intitulé" name={`title-${item.key}`} required value={item.title} onChange={(event) => update(index, 'title', event.target.value)} />
                  <Field label="Structure" name={`organization-${item.key}`} optional value={item.organization} onChange={(event) => update(index, 'organization', event.target.value)} />
                </div>
                <div className="form__row">
                  <Field label="Période" name={`period-${item.key}`} optional placeholder="2024 — 2025" value={item.period} onChange={(event) => update(index, 'period', event.target.value)} />
                  <Field label="Lien" name={`url-${item.key}`} type="url" optional value={item.url} onChange={(event) => update(index, 'url', event.target.value)} />
                </div>
                <Field label="Description" name={`description-${item.key}`} as="textarea" rows={3} optional value={item.description ?? ''} onChange={(event) => update(index, 'description', event.target.value)} />
              </fieldset>
            ))}
          </div>
        </section>
        {message && (
          <p className={`alert alert--${message.type}`} role="status">
            {message.text}
          </p>
        )}
        <div className="form__actions">
          <button type="submit" className="button button--primary" disabled={saving}>
            {saving ? 'Enregistrement…' : 'Enregistrer le parcours'}
          </button>
        </div>
      </form>
    </>
  )
}
