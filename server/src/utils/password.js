// Règle de mot de passe fort pour le compte administrateur.

// Mots trop courants (ou liés au site) interdits dans le mot de passe
const FORBIDDEN = ['password', 'motdepasse', 'admin', 'azerty', 'qwerty', '123456', 'portfolio', 'soleil', 'bonjour', 'zelda']

/** Renvoie la liste des problèmes (vide si le mot de passe est assez fort). */
export function passwordProblems(password, email = '') {
  const problems = []
  const value = String(password ?? '')
  const lower = value.toLowerCase()

  if (value.length < 14) problems.push('au moins 14 caractères')

  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) => pattern.test(value)).length
  if (kinds < 3) problems.push('au moins 3 types de caractères parmi : minuscules, majuscules, chiffres, symboles')

  const found = FORBIDDEN.find((word) => lower.includes(word))
  if (found) problems.push(`pas de mot trop courant (« ${found} »)`)

  const localPart = String(email).split('@')[0].toLowerCase()
  if (localPart.length >= 4 && lower.includes(localPart)) problems.push('ne pas reprendre votre adresse e-mail')

  if (/(.)\1{3,}/.test(value)) problems.push('pas plus de 3 caractères identiques à la suite')
  return problems
}
