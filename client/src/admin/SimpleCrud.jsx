import { useState } from 'react'
import { api } from '../api/client.js'
import { ErrorState, Loading } from '../components/States.jsx'
import { useApi } from '../hooks/useApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import Field from './Field.jsx'

/**
 * Écran générique liste + formulaire pour une ressource simple
 * (catégories, labels, compétences).
 *
 * fields : [{ name, label, type, default, render? , ...props }]
 */
export default function SimpleCrud({ title, endpoint, fields, columns, itemName }) {
  useDocumentTitle(title)
  const { data, error, loading, reload } = useApi(endpoint)
  const emptyValues = Object.fromEntries(fields.map((field) => [field.name, field.default ?? '']))
  const [values, setValues] = useState(emptyValues)
  const [editingId, setEditingId] = useState(null)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const reset = () => {
    setValues(emptyValues)
    setEditingId(null)
    setErrors({})
  }

  const edit = (item) => {
    setEditingId(item.id)
    setValues(Object.fromEntries(fields.map((field) => [field.name, item[field.name] ?? field.default ?? ''])))
    setErrors({})
    setMessage(null)
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      await api(editingId ? `${endpoint}/${editingId}` : endpoint, {
        method: editingId ? 'PUT' : 'POST',
        body: values,
      })
      setMessage({ type: 'success', text: editingId ? 'Modifications enregistrées.' : `${itemName} ajouté(e).` })
      reset()
      reload()
    } catch (saveError) {
      setErrors(saveError.details ?? {})
      setMessage({ type: 'error', text: saveError.message })
    } finally {
      setSaving(false)
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Supprimer « ${item.name} » ?`)) return
    try {
      await api(`${endpoint}/${item.id}`, { method: 'DELETE' })
      if (editingId === item.id) reset()
      reload()
    } catch (deleteError) {
      setMessage({ type: 'error', text: deleteError.message })
    }
  }

  const update = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
  }

  return (
    <>
      <header className="admin__header">
        <h1>{title}</h1>
      </header>

      <section className="admin__panel">
        <h2>{editingId ? `Modifier` : `Ajouter`}</h2>
        <form className="form" onSubmit={submit}>
          <div className="form__row">
            {fields.map(({ default: _default, ...field }) => (
              <Field key={field.name} {...field} value={values[field.name]} onChange={update} error={errors[field.name]} />
            ))}
          </div>
          {message && (
            <p className={`alert alert--${message.type}`} role="status">
              {message.text}
            </p>
          )}
          <div className="form__actions">
            <button type="submit" className="button button--primary" disabled={saving}>
              {editingId ? 'Enregistrer' : 'Ajouter'}
            </button>
            {editingId && (
              <button type="button" className="button button--ghost" onClick={reset}>
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin__panel">
        {loading && !data && <Loading />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {data &&
          (data.length === 0 ? (
            <p className="muted">Aucun élément pour le moment.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                    <th>
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((item) => (
                    <tr key={item.id}>
                      {columns.map((column) => (
                        <td key={column.key}>{column.render ? column.render(item) : item[column.key]}</td>
                      ))}
                      <td>
                        <div className="table__actions">
                          <button type="button" className="button button--small" onClick={() => edit(item)}>
                            Modifier
                          </button>
                          <button type="button" className="button button--small button--danger" onClick={() => remove(item)}>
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
