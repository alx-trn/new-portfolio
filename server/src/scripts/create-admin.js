// Crée (ou met à jour) le compte de l'utilisateur propriétaire du portfolio.
// Usage : npm run create-admin -- admin@exemple.fr "MotDePasseSolide" [prénom] [nom]
//    ou : npm run create-admin   (les valeurs sont alors demandées)
//
// - Si l'e-mail existe déjà, seul le mot de passe est changé.
// - Sinon, si les données de démonstration ont créé un utilisateur sans mot de passe,
//   ce compte est repris (nouvel e-mail + mot de passe).
// - Sinon, un nouvel utilisateur est créé.
import readline from 'node:readline/promises'
import bcrypt from 'bcryptjs'
import { pool, query } from '../db.js'
import { passwordProblems } from '../utils/password.js'

async function ask(rl, question) {
  return (await rl.question(question)).trim()
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
try {
  const email = (process.argv[2] ?? (await ask(rl, 'E-mail administrateur : '))).toLowerCase()
  const password = process.argv[3] ?? (await ask(rl, 'Mot de passe (14 caractères min., 3 types de caractères) : '))

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('E-mail invalide.')
  const problems = passwordProblems(password, email)
  if (problems.length > 0) {
    throw new Error(`Mot de passe trop faible. Il faut : ${problems.join(' ; ')}.`)
  }

  const hash = await bcrypt.hash(password, 12)

  const updated = await query('UPDATE utilisateur SET mot_de_passe = ? WHERE email = ?', [hash, email])
  if (updated.affectedRows > 0) {
    console.log(`Mot de passe mis à jour : ${email}`)
  } else {
    const claimed = await query(
      "UPDATE utilisateur SET email = ?, mot_de_passe = ? WHERE mot_de_passe = '' ORDER BY id_utilisateur LIMIT 1",
      [email, hash],
    )
    if (claimed.affectedRows > 0) {
      console.log(`Compte de démonstration repris avec l'e-mail ${email}.`)
    } else {
      const firstName = process.argv[4] ?? (await ask(rl, 'Prénom : '))
      const lastName = process.argv[5] ?? (await ask(rl, 'Nom : '))
      if (!firstName || !lastName) throw new Error('Le prénom et le nom sont obligatoires.')
      await query('INSERT INTO utilisateur (nom, prenom, email, mot_de_passe) VALUES (?, ?, ?, ?)', [
        lastName.slice(0, 100),
        firstName.slice(0, 100),
        email,
        hash,
      ])
      console.log(`Compte administrateur créé : ${email}`)
    }
  }
} catch (error) {
  console.error(`Erreur : ${error.message}`)
  process.exitCode = 1
} finally {
  rl.close()
  await pool.end()
}
