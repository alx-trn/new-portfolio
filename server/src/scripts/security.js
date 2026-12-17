// Outils de secours pour la sécurité de l'administration (à lancer sur le serveur).
//   npm run security -- unlock [email]   débloque un compte verrouillé (ou tous)
//   npm run security -- disable-2fa      désactive la double authentification
//                                        (téléphone perdu, appli supprimée…)
//   npm run security -- status           affiche l'état actuel
import { disableTwoFactor, lockRemaining, twoFactorEnabled, unlock } from '../services/security.js'

const [command, email] = process.argv.slice(2)

switch (command) {
  case 'unlock':
    unlock(email)
    console.log(email ? `Compte débloqué : ${email}` : 'Tous les comptes ont été débloqués.')
    break
  case 'disable-2fa':
    disableTwoFactor()
    console.log('Double authentification désactivée. Réactivez-la depuis Administration → Profil & CV.')
    break
  case 'status':
    console.log(`Double authentification : ${twoFactorEnabled() ? 'activée' : 'désactivée'}`)
    if (email) console.log(`Verrouillage de ${email} : ${lockRemaining(email) > 0 ? 'oui' : 'non'}`)
    break
  default:
    console.log('Commandes : unlock [email] | disable-2fa | status')
    process.exitCode = 1
}
