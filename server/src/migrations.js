import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { query } from './db.js'
import { uploadPath } from './middleware/upload.js'
import { slugify } from './utils/slug.js'

const GENERIC_UPLOAD = /^\/uploads\/\d{13}-[0-9a-f]{16}\.(png|jpe?g|webp|gif|avif)$/i

async function renameProjectImages() {
  const images = await query(
    `SELECT i.id_image AS id, i.chemin AS link, p.titre AS title
       FROM image i JOIN projet p ON p.id_projet = i.projet_id
      ORDER BY i.projet_id, i.id_image`,
  )
  const counters = new Map()
  let renamed = 0
  for (const image of images) {
    const position = (counters.get(image.title) ?? 0) + 1
    counters.set(image.title, position)
    if (!GENERIC_UPLOAD.test(image.link ?? '')) continue
    const extension = path.extname(image.link).toLowerCase()
    const filename = `${slugify(image.title, 50) || 'projet'}-capture-${position}-${crypto.randomBytes(4).toString('hex')}${extension}`
    try {
      await fs.rename(uploadPath(image.link), uploadPath(filename))
    } catch {
      continue
    }
    await query('UPDATE image SET chemin = ? WHERE id_image = ?', [`/uploads/${filename}`, image.id])
    renamed += 1
  }
  if (renamed > 0) console.log(`${renamed} image(s) renommée(s) avec le nom du projet.`)
}

export async function runDataFixes() {
  try {
    const column = await query(
      `SELECT COUNT(*) AS found FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'projet' AND COLUMN_NAME = 'lien_site'`,
    )
    if (Number(column[0]?.found) === 0) {
      await query('ALTER TABLE projet ADD COLUMN lien_site VARCHAR(255) NULL AFTER lien_github')
      console.log('Base mise à jour : colonne projet.lien_site ajoutée.')
    }

    const result = await query(
      `UPDATE utilisateur
          SET lien_github = IF(lien_github IS NULL OR lien_github IN ('', 'https://github.com/'), 'https://github.com/alx-trn', lien_github),
              lien_linkedin = IF(lien_linkedin IS NULL OR lien_linkedin IN ('', 'https://www.linkedin.com/'), 'https://www.linkedin.com/in/alex-tiron/', lien_linkedin)`,
    )
    if (result.changedRows > 0) console.log('Liens GitHub et LinkedIn du profil mis à jour.')

    await renameProjectImages()
  } catch (error) {
    console.warn(`Corrections de données ignorées (${error.code ?? error.message}).`)
  }
}
