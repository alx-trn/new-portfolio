import { HttpError } from './http.js'

/**
 * Validation minimale d'un corps de requête.
 *
 * Chaque champ du schéma décrit : type ('string' | 'text' | 'int' | 'bool' |
 * 'url' | 'email' | 'color' | 'ids'), required, max, min.
 * Retourne un objet ne contenant que les champs connus, nettoyés.
 */
export function validate(body, schema, { partial = false } = {}) {
  const input = body && typeof body === 'object' ? body : {}
  const output = {}
  const errors = {}

  for (const [field, rules] of Object.entries(schema)) {
    const value = input[field]
    const missing = value === undefined || value === null || value === ''

    if (missing) {
      // En mise à jour partielle, un champ absent est laissé tel quel.
      if (partial && value === undefined) continue
      if (rules.required) {
        errors[field] = 'Ce champ est obligatoire.'
      } else {
        output[field] = defaultFor(rules)
      }
      continue
    }

    switch (rules.type) {
      case 'int': {
        const number = Number(value)
        if (!Number.isInteger(number)) {
          errors[field] = 'Nombre entier attendu.'
        } else if (rules.min !== undefined && number < rules.min) {
          errors[field] = `Valeur minimale : ${rules.min}.`
        } else if (rules.max !== undefined && number > rules.max) {
          errors[field] = `Valeur maximale : ${rules.max}.`
        } else {
          output[field] = number
        }
        break
      }
      case 'bool':
        output[field] = value === true || value === 'true' || value === 1 || value === '1' ? 1 : 0
        break
      case 'ids':
        if (!Array.isArray(value) || !value.every((id) => Number.isInteger(Number(id)) && Number(id) > 0)) {
          errors[field] = 'Liste d’identifiants attendue.'
        } else {
          output[field] = [...new Set(value.map(Number))]
        }
        break
      default: {
        const text = String(value).trim()
        const max = rules.max ?? (rules.type === 'text' ? 20000 : 255)
        if (text.length > max) {
          errors[field] = `${max} caractères maximum.`
        } else if (rules.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
          errors[field] = 'Adresse e-mail invalide.'
        } else if (rules.type === 'url' && text && !isSafeUrl(text)) {
          errors[field] = 'Adresse web invalide (http:// ou https://).'
        } else if (rules.type === 'color' && !/^#[0-9a-fA-F]{6}$/.test(text)) {
          errors[field] = 'Couleur au format #RRGGBB attendue.'
        } else if (rules.required && !text) {
          errors[field] = 'Ce champ est obligatoire.'
        } else {
          output[field] = text
        }
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(422, 'Certains champs sont invalides.', errors)
  }
  return output
}

function defaultFor(rules) {
  if ('default' in rules) return rules.default
  if (rules.type === 'int') return null
  if (rules.type === 'bool') return 0
  if (rules.type === 'ids') return []
  return ''
}

/** Accepte les URL http(s) et les chemins locaux commençant par « / ». */
function isSafeUrl(value) {
  if (value.startsWith('/') && !value.startsWith('//')) return true
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'categorie'
}
