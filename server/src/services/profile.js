import { query, queryOne } from '../db.js'

export async function getProfile() {
  const row = await queryOne(
    `SELECT full_name AS fullName, job_title AS jobTitle, tagline, about, email, phone,
            location, github_url AS githubUrl, linkedin_url AS linkedinUrl,
            avatar_url AS avatarUrl, cv_file AS cvFile
       FROM profile WHERE id = 1`,
  )
  return (
    row ?? {
      fullName: '', jobTitle: '', tagline: '', about: '', email: '', phone: '',
      location: '', githubUrl: '', linkedinUrl: '', avatarUrl: '', cvFile: '',
    }
  )
}

export function listSkills() {
  return query('SELECT id, name, skill_group AS `group`, level, position FROM skills ORDER BY position, name')
}

export function listActivities() {
  return query(
    'SELECT id, title, organization, period, description, url, position FROM activities ORDER BY position, id',
  )
}

export function listCategories() {
  return query('SELECT id, name, slug, position FROM categories ORDER BY position, name')
}

export function listLabels() {
  return query('SELECT id, name, color FROM labels ORDER BY name')
}
