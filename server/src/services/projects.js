import { query, queryOne } from '../db.js'

const PROJECT_COLUMNS = `
  p.id, p.title, p.summary, p.description, p.cover_url AS coverUrl,
  p.repo_url AS repoUrl, p.demo_url AS demoUrl, p.year,
  p.featured, p.published, p.position, p.category_id AS categoryId,
  c.name AS categoryName, c.slug AS categorySlug,
  p.created_at AS createdAt, p.updated_at AS updatedAt`

function toProject(row, labelsByProject, imagesByProject) {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    description: row.description ?? '',
    coverUrl: row.coverUrl,
    repoUrl: row.repoUrl,
    demoUrl: row.demoUrl,
    year: row.year,
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    position: row.position,
    category: row.categoryId ? { id: row.categoryId, name: row.categoryName, slug: row.categorySlug } : null,
    labels: labelsByProject.get(row.id) ?? [],
    images: imagesByProject?.get(row.id) ?? [],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

async function labelsFor(projectIds) {
  const map = new Map()
  if (projectIds.length === 0) return map
  const placeholders = projectIds.map(() => '?').join(',')
  const rows = await query(
    `SELECT pl.project_id AS projectId, l.id, l.name, l.color
       FROM project_labels pl JOIN labels l ON l.id = pl.label_id
      WHERE pl.project_id IN (${placeholders})
      ORDER BY l.name`,
    projectIds,
  )
  for (const { projectId, ...label } of rows) {
    if (!map.has(projectId)) map.set(projectId, [])
    map.get(projectId).push(label)
  }
  return map
}

async function imagesFor(projectIds) {
  const map = new Map()
  if (projectIds.length === 0) return map
  const placeholders = projectIds.map(() => '?').join(',')
  const rows = await query(
    `SELECT id, project_id AS projectId, filename, alt
       FROM images WHERE project_id IN (${placeholders})
      ORDER BY position, id`,
    projectIds,
  )
  for (const { projectId, filename, ...image } of rows) {
    if (!map.has(projectId)) map.set(projectId, [])
    map.get(projectId).push({ ...image, url: `/uploads/${filename}` })
  }
  return map
}

export async function listProjects({ includeUnpublished = false, featuredOnly = false } = {}) {
  const conditions = []
  if (!includeUnpublished) conditions.push('p.published = 1')
  if (featuredOnly) conditions.push('p.featured = 1')
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const rows = await query(
    `SELECT ${PROJECT_COLUMNS}
       FROM projects p LEFT JOIN categories c ON c.id = p.category_id
       ${where}
      ORDER BY p.position, p.year DESC, p.id DESC`,
  )
  const labels = await labelsFor(rows.map((row) => row.id))
  return rows.map((row) => toProject(row, labels))
}

export async function getProject(id, { includeUnpublished = false } = {}) {
  const row = await queryOne(
    `SELECT ${PROJECT_COLUMNS}
       FROM projects p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ? ${includeUnpublished ? '' : 'AND p.published = 1'}`,
    [id],
  )
  if (!row) return null
  const [labels, images] = await Promise.all([labelsFor([id]), imagesFor([id])])
  return toProject(row, labels, images)
}

/** Projets précédent / suivant pour la navigation de la page détail. */
export async function getSiblings(id) {
  const projects = await query(
    'SELECT id, title FROM projects WHERE published = 1 ORDER BY position, year DESC, id DESC',
  )
  const index = projects.findIndex((project) => project.id === id)
  if (index === -1 || projects.length < 2) return { previous: null, next: null }
  return {
    previous: projects[(index - 1 + projects.length) % projects.length],
    next: projects[(index + 1) % projects.length],
  }
}
