import { query, queryOne } from '../db.js'

const PROJECT_COLUMNS = `
  p.id_projet AS id, p.titre AS title, p.description, p.lien_github AS githubUrl, p.lien_site AS siteUrl,
  p.date_realisation AS date, p.utilisateur_id AS userId,
  c.id_categorie AS categoryId, c.nom AS categoryName`

const FROM = 'FROM projet p JOIN categorie c ON c.id_categorie = p.categorie_id'
const ORDER = 'ORDER BY p.date_realisation IS NULL, p.date_realisation DESC, p.id_projet DESC'

/** Premières phrases de la description, pour les listes. */
export function excerpt(text, max = 180) {
  const firstParagraph = String(text ?? '').split(/\n\s*\n/)[0].trim()
  if (firstParagraph.length <= max) return firstParagraph
  return `${firstParagraph.slice(0, max).replace(/\s+\S*$/, '')}…`
}

function toProject(row, related) {
  const images = related.images.get(row.id) ?? []
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    summary: excerpt(row.description),
    githubUrl: row.githubUrl ?? '',
    siteUrl: row.siteUrl ?? '',
    date: row.date,
    year: row.date ? Number(row.date.slice(0, 4)) : null,
    category: { id: row.categoryId, name: row.categoryName },
    labels: related.labels.get(row.id) ?? [],
    skills: related.skills.get(row.id) ?? [],
    images,
    coverUrl: images[0]?.url ?? '',
  }
}

async function groupBy(sql, ids, mapRow) {
  const map = new Map()
  if (ids.length === 0) return map
  const rows = await query(sql.replace('(?)', `(${ids.map(() => '?').join(',')})`), ids)
  for (const row of rows) {
    if (!map.has(row.projectId)) map.set(row.projectId, [])
    map.get(row.projectId).push(mapRow(row))
  }
  return map
}

async function relatedFor(ids) {
  const [labels, skills, images] = await Promise.all([
    groupBy(
      `SELECT pl.projet_id AS projectId, l.id_label AS id, l.nom AS name
         FROM projet_label pl JOIN label l ON l.id_label = pl.label_id
        WHERE pl.projet_id IN (?) ORDER BY l.nom`,
      ids,
      ({ id, name }) => ({ id, name }),
    ),
    groupBy(
      `SELECT pc.projet_id AS projectId, c.id_competence AS id, c.nom AS name, c.niveau AS level
         FROM projet_competence pc JOIN competence c ON c.id_competence = pc.competence_id
        WHERE pc.projet_id IN (?) ORDER BY c.nom`,
      ids,
      ({ id, name, level }) => ({ id, name, level }),
    ),
    groupBy(
      `SELECT projet_id AS projectId, id_image AS id, chemin AS url, alt
         FROM image WHERE projet_id IN (?) ORDER BY id_image`,
      ids,
      ({ id, url, alt }) => ({ id, url, alt: alt ?? '' }),
    ),
  ])
  return { labels, skills, images }
}

export async function listProjects() {
  const rows = await query(`SELECT ${PROJECT_COLUMNS} ${FROM} ${ORDER}`)
  const related = await relatedFor(rows.map((row) => row.id))
  return rows.map((row) => toProject(row, related))
}

export async function getProject(id) {
  const row = await queryOne(`SELECT ${PROJECT_COLUMNS} ${FROM} WHERE p.id_projet = ?`, [id])
  if (!row) return null
  return toProject(row, await relatedFor([id]))
}

/** Projets précédent / suivant pour la navigation de la page détail. */
export async function getSiblings(id) {
  const projects = await query(`SELECT p.id_projet AS id, p.titre AS title FROM projet p ${ORDER}`)
  const index = projects.findIndex((project) => project.id === id)
  if (index === -1 || projects.length < 2) return { previous: null, next: null }
  return {
    previous: projects[(index - 1 + projects.length) % projects.length],
    next: projects[(index + 1) % projects.length],
  }
}
