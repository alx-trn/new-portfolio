import { api } from '../api/client.js'

export function uploadImage(file, { alt = '', projectId } = {}) {
  const form = new FormData()
  form.append('image', file)
  form.append('alt', alt)
  if (projectId) form.append('projectId', String(projectId))
  return api('/admin/images', { method: 'POST', body: form })
}

export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value.replace(' ', 'T'))
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
}

export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`
  return `${(bytes / 1024 / 1024).toFixed(1)} Mo`
}
