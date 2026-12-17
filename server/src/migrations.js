import { query } from './db.js'

/**
 * Petites corrections de données appliquées au démarrage du serveur.
 * Chacune est sans effet si elle a déjà été appliquée, et ne remplace
 * jamais une valeur saisie dans l'administration.
 */
export async function runDataFixes() {
  try {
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
