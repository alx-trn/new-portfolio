import { query, queryOne } from '../db.js'

// Le portfolio présente un seul utilisateur : le premier de la table (le propriétaire).
const PROFILE_COLUMNS = `id_utilisateur AS id, nom AS lastName, prenom AS firstName, email,
  image_profil AS avatarUrl, description AS about, lien_cv AS cvLink,
  lien_github AS githubUrl, lien_linkedin AS linkedinUrl`

const EMPTY_PROFILE = {
  id: null, lastName: '', firstName: '', fullName: '', email: '',
  avatarUrl: '', about: '', cvLink: '', githubUrl: '', linkedinUrl: '',
}

export async function getOwner() {
  const row = await queryOne(`SELECT ${PROFILE_COLUMNS} FROM utilisateur ORDER BY id_utilisateur LIMIT 1`)
  if (!row) return { ...EMPTY_PROFILE }
  const profile = Object.fromEntries(Object.entries(row).map(([key, value]) => [key, value ?? '']))
  profile.id = row.id
  profile.fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ')
  return profile
}

/** Profil visible par tous : sans e-mail de connexion ni chemin du fichier CV. */
export function toPublicProfile({ email, cvLink, ...profile }) {
  return { ...profile, hasCv: Boolean(cvLink) }
}

export function listSkills() {
  return query('SELECT id_competence AS id, nom AS name, niveau AS level FROM competence ORDER BY id_competence')
}

export function listCategories() {
  return query('SELECT id_categorie AS id, nom AS name FROM categorie ORDER BY nom')
}

export function listLabels() {
  return query('SELECT id_label AS id, nom AS name FROM label ORDER BY nom')
}
