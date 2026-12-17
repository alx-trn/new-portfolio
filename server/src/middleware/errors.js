import multer from 'multer'
import { HttpError } from '../utils/http.js'

export function notFoundHandler(request, response) {
  response.status(404).json({ error: 'Route API introuvable.' })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, request, response, next) {
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: error.message, details: error.details })
    return
  }

  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE' ? 'Fichier trop volumineux.' : 'Envoi de fichier invalide.'
    response.status(400).json({ error: message })
    return
  }

  if (error?.type === 'entity.parse.failed') {
    response.status(400).json({ error: 'Corps de requête JSON invalide.' })
    return
  }

  if (error?.code === 'ER_DUP_ENTRY') {
    response.status(409).json({ error: 'Cet élément existe déjà.' })
    return
  }

  if (error?.code === 'ER_NO_REFERENCED_ROW_2' || error?.code === 'ER_NO_REFERENCED_ROW') {
    response.status(422).json({ error: 'Un élément lié (catégorie, label, compétence ou projet) n’existe pas.' })
    return
  }

  if (error?.code === 'ER_ROW_IS_REFERENCED_2' || error?.code === 'ER_ROW_IS_REFERENCED') {
    response.status(409).json({ error: 'Impossible de supprimer : cet élément est encore utilisé par un projet.' })
    return
  }

  if (error?.code === 'ER_NO_SUCH_TABLE' || error?.code === 'ER_BAD_FIELD_ERROR') {
    console.error(`Base de données incomplète (${error.sqlMessage}) : importez database/schema.sql.`)
    response.status(503).json({
      error: 'Base de données incomplète : importez database/schema.sql dans phpMyAdmin.',
    })
    return
  }

  if (error?.code === 'ECONNREFUSED' || error?.code === 'ER_ACCESS_DENIED_ERROR' || error?.code === 'ER_BAD_DB_ERROR') {
    console.error('Base de données inaccessible :', error.code)
    response.status(503).json({ error: 'Base de données indisponible.' })
    return
  }

  console.error(error)
  response.status(500).json({ error: 'Erreur interne du serveur.' })
}
