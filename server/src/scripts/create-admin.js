// Crée (ou met à jour) le compte administrateur.
// Usage : npm run create-admin -- admin@exemple.fr "MotDePasseSolide"
//    ou : npm run create-admin   (les valeurs sont alors demandées)
import readline from 'node:readline/promises'
import bcrypt from 'bcryptjs'
import { pool, query } from '../db.js'

async function ask(rl, question) {
  return (await rl.question(question)).trim()
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
try {
  const email = (process.argv[2] ?? (await ask(rl, 'E-mail administrateur : '))).toLowerCase()
  const password = process.argv[3] ?? (await ask(rl, 'Mot de passe (12 caractères min.) : '))

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('E-mail invalide.')
  if (password.length < 12) throw new Error('Le mot de passe doit contenir au moins 12 caractères.')

  const hash = await bcrypt.hash(password, 12)
  await query(
    `INSERT INTO users (email, password_hash) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [email, hash],
  )
  console.log(`Compte administrateur prêt : ${email}`)
} catch (error) {
  console.error(`Erreur : ${error.message}`)
  process.exitCode = 1
} finally {
  rl.close()
  await pool.end()
}
