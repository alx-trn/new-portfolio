import { query } from './db.js'

/**
 * Petites corrections de données appliquées au démarrage du serveur.
 * Chacune est sans effet si elle a déjà été appliquée.
 */
export async function runDataFixes() {
  try {
    // Remplace le nom provisoire des données de démonstration par « alex tiron »
    // (un nom saisi dans l'administration n'est jamais écrasé).
    const result = await query(
      `INSERT INTO profile (id, full_name) VALUES (1, 'alex tiron')
       ON DUPLICATE KEY UPDATE full_name = IF(full_name IN ('', 'Prénom Nom'), 'alex tiron', full_name)`,
    )
    // Avec ON DUPLICATE KEY UPDATE, 2 lignes « affectées » signifie qu'une mise à jour a eu lieu.
    if (result.affectedRows === 2) {
      console.log('Nom du profil mis à jour : alex tiron.')
    }
  } catch (error) {
    // Base absente ou incomplète : le message d'erreur des routes l'expliquera.
    console.warn(`Corrections de données ignorées (${error.code ?? error.message}).`)
  }
}
