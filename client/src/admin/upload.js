import { api } from '../api/client.js'

/** Envoie une image d'un projet (une image appartient toujours à un projet). */
export function uploadImage(file, { alt = '', projectId }) {
  const form = new FormData()
  form.append('image', file)
  form.append('alt', alt)
  form.append('projectId', String(projectId))
  return api('/admin/images', { method: 'POST', body: form })
}

/** Envoie la photo de profil (stockée dans utilisateur.image_profil). */
export function uploadAvatar(file) {
  const form = new FormData()
  form.append('image', file)
  return api('/admin/profile/avatar', { method: 'POST', body: form })
}

export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value.replace(' ', 'T'))
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
}
