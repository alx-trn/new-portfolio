import { query } from './db.js'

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
  } catch (error) {
    console.warn(`Corrections de données ignorées (${error.code ?? error.message}).`)
  }
}
