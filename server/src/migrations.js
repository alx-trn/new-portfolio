import { query } from './db.js'

/**
 * Petites corrections de données appliquées au démarrage du serveur.
 * Chacune est sans effet si elle a déjà été appliquée, et ne remplace
 * jamais une valeur saisie dans l'administration.
 */
export async function runDataFixes() {
  try {
    // Ajout de la colonne projet.lien_site (site en ligne) aux bases créées avant elle.
    const column = await query(
      `SELECT COUNT(*) AS found FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'projet' AND COLUMN_NAME = 'lien_site'`,
    )
    if (Number(column[0]?.found) === 0) {
      await query('ALTER TABLE projet ADD COLUMN lien_site VARCHAR(255) NULL AFTER lien_github')
      console.log('Base mise à jour : colonne projet.lien_site ajoutée.')
    }

    // Remplace les liens provisoires des anciennes données de démonstration.
    const result = await query(
      `UPDATE utilisateur
          SET lien_github = IF(lien_github IS NULL OR lien_github IN ('', 'https://github.com/'), 'https://github.com/alx-trn', lien_github),
              lien_linkedin = IF(lien_linkedin IS NULL OR lien_linkedin IN ('', 'https://www.linkedin.com/'), 'https://www.linkedin.com/in/alex-tiron/', lien_linkedin)`,
    )
    if (result.changedRows > 0) console.log('Liens GitHub et LinkedIn du profil mis à jour.')
  } catch (error) {
    // Base absente ou incomplète : le message d'erreur des routes l'expliquera.
    console.warn(`Corrections de données ignorées (${error.code ?? error.message}).`)
  }
}
