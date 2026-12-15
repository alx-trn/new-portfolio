import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'
import { config } from '../config.js'
import { HttpError } from '../utils/http.js'

fs.mkdirSync(config.paths.uploads, { recursive: true })

const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'application/pdf': '.pdf',
}

function createUploader(allowedTypes, maxSize) {
  return multer({
    storage: multer.diskStorage({
      destination: config.paths.uploads,
      // Nom aléatoire : jamais le nom fourni par le navigateur.
      filename: (request, file, callback) => {
        callback(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${EXTENSIONS[file.mimetype]}`)
      },
    }),
    limits: { fileSize: maxSize, files: 1 },
    fileFilter: (request, file, callback) => {
      if (allowedTypes.includes(file.mimetype)) {
        callback(null, true)
      } else {
        callback(new HttpError(415, 'Type de fichier non autorisé.'))
      }
    },
  })
}

export const imageUpload = createUploader(
  ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
  5 * 1024 * 1024,
)

export const pdfUpload = createUploader(['application/pdf'], 10 * 1024 * 1024)

export function uploadPath(filename) {
  return path.join(config.paths.uploads, path.basename(filename))
}

export async function removeUpload(filename) {
  if (!filename) return
  await fs.promises.rm(uploadPath(filename), { force: true })
}
