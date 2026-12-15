import { Router } from 'express'
import { query, queryOne, transaction } from '../../db.js'
import { requireAuth } from '../../middleware/auth.js'
import { imageUpload, pdfUpload, removeUpload } from '../../middleware/upload.js'
import { getProfile, listActivities } from '../../services/profile.js'
import { getProject, listProjects } from '../../services/projects.js'
import { HttpError, notFound, parseId } from '../../utils/http.js'
import { slugify, validate } from '../../utils/validate.js'
import { crudRouter } from './crud.js'

const router = Router()
router.use('/admin', requireAuth)

// Tableau de bord ---------------------------------------------------------
router.get('/admin/dashboard', async (request, response) => {
  const counts = await queryOne(`
    SELECT
      (SELECT COUNT(*) FROM projects)                  AS projects,
      (SELECT COUNT(*) FROM projects WHERE published = 1) AS publishedProjects,
      (SELECT COUNT(*) FROM categories)                AS categories,
      (SELECT COUNT(*) FROM skills)                    AS skills,
      (SELECT COUNT(*) FROM labels)                    AS labels,
      (SELECT COUNT(*) FROM images)                    AS images,
      (SELECT COUNT(*) FROM activities)                AS activities,
      (SELECT COUNT(*) FROM messages)                  AS messages,
      (SELECT COUNT(*) FROM messages WHERE is_read = 0) AS unreadMessages`)
  const latestMessages = await query(
    `SELECT id, name, email, subject, is_read AS isRead, created_at AS createdAt
       FROM messages ORDER BY created_at DESC, id DESC LIMIT 5`,
  )
  const stats = Object.fromEntries(Object.entries(counts).map(([key, value]) => [key, Number(value)]))
  response.json({
    stats,
    latestMessages: latestMessages.map((message) => ({ ...message, isRead: Boolean(message.isRead) })),
    user: request.user,
  })
})

// Projets -----------------------------------------------------------------
const projectSchema = {
  title: { type: 'string', required: true, max: 160 },
  summary: { type: 'string', max: 300 },
  description: { type: 'text' },
  categoryId: { type: 'int', min: 1 },
  coverUrl: { type: 'url' },
  repoUrl: { type: 'url' },
  demoUrl: { type: 'url' },
  year: { type: 'int', min: 1990, max: 2100 },
  featured: { type: 'bool' },
  published: { type: 'bool', default: 1 },
  position: { type: 'int', default: 0 },
  labelIds: { type: 'ids' },
}
const projectColumns = {
  title: 'title', summary: 'summary', description: 'description', categoryId: 'category_id',
  coverUrl: 'cover_url', repoUrl: 'repo_url', demoUrl: 'demo_url', year: 'year',
  featured: 'featured', published: 'published', position: 'position',
}

async function saveProject(connection, id, data) {
  const { labelIds, ...fields } = data
  const keys = Object.keys(fields)
  let projectId = id

  if (id === null) {
    const [result] = await connection.execute(
      `INSERT INTO projects (${keys.map((key) => projectColumns[key]).join(', ')})
       VALUES (${keys.map(() => '?').join(', ')})`,
      keys.map((key) => fields[key]),
    )
    projectId = result.insertId
  } else if (keys.length > 0) {
    const [result] = await connection.execute(
      `UPDATE projects SET ${keys.map((key) => `${projectColumns[key]} = ?`).join(', ')} WHERE id = ?`,
      [...keys.map((key) => fields[key]), id],
    )
    if (result.affectedRows === 0) throw notFound('Projet')
  }

  if (labelIds !== undefined) {
    await connection.execute('DELETE FROM project_labels WHERE project_id = ?', [projectId])
    for (const labelId of labelIds) {
      await connection.execute('INSERT INTO project_labels (project_id, label_id) VALUES (?, ?)', [projectId, labelId])
    }
  }
  return projectId
}

router.get('/admin/projects', async (request, response) => {
  response.json(await listProjects({ includeUnpublished: true }))
})

router.get('/admin/projects/:id', async (request, response) => {
  const project = await getProject(parseId(request.params.id), { includeUnpublished: true })
  if (!project) throw notFound('Projet')
  response.json(project)
})

router.post('/admin/projects', async (request, response) => {
  const data = validate(request.body, projectSchema)
  const id = await transaction((connection) => saveProject(connection, null, data))
  response.status(201).json(await getProject(id, { includeUnpublished: true }))
})

router.put('/admin/projects/:id', async (request, response) => {
  const id = parseId(request.params.id)
  const data = validate(request.body, projectSchema, { partial: true })
  await transaction((connection) => saveProject(connection, id, data))
  const project = await getProject(id, { includeUnpublished: true })
  if (!project) throw notFound('Projet')
  response.json(project)
})

router.delete('/admin/projects/:id', async (request, response) => {
  const result = await query('DELETE FROM projects WHERE id = ?', [parseId(request.params.id)])
  if (result.affectedRows === 0) throw notFound('Projet')
  response.status(204).end()
})

// Catégories, compétences, labels ---------------------------------------
router.use(
  crudRouter({
    path: '/admin/categories',
    table: 'categories',
    select: 'id, name, slug, position',
    orderBy: 'position, name',
    label: 'Catégorie',
    schema: {
      name: { type: 'string', required: true, max: 80 },
      position: { type: 'int', default: 0 },
    },
    columns: { name: 'name', slug: 'slug', position: 'position' },
    prepare: (data) => (data.name ? { ...data, slug: slugify(data.name) } : data),
  }),
)

router.use(
  crudRouter({
    path: '/admin/skills',
    table: 'skills',
    select: 'id, name, skill_group AS `group`, level, position',
    orderBy: 'position, name',
    label: 'Compétence',
    schema: {
      name: { type: 'string', required: true, max: 80 },
      group: { type: 'string', max: 60, default: 'Général' },
      level: { type: 'int', min: 0, max: 100, default: 50 },
      position: { type: 'int', default: 0 },
    },
    columns: { name: 'name', group: 'skill_group', level: 'level', position: 'position' },
  }),
)

router.use(
  crudRouter({
    path: '/admin/labels',
    table: 'labels',
    select: 'id, name, color',
    orderBy: 'name',
    label: 'Label',
    schema: {
      name: { type: 'string', required: true, max: 60 },
      color: { type: 'color', default: '#7c8cff' },
    },
    columns: { name: 'name', color: 'color' },
  }),
)

// Images ------------------------------------------------------------------
const IMAGE_SELECT = `id, filename, original_name AS originalName, alt, mime_type AS mimeType,
  size_bytes AS sizeBytes, project_id AS projectId, position, created_at AS createdAt`

const withUrl = (image) => ({ ...image, url: `/uploads/${image.filename}` })

router.get('/admin/images', async (request, response) => {
  const rows = await query(`SELECT ${IMAGE_SELECT} FROM images ORDER BY created_at DESC, id DESC`)
  response.json(rows.map(withUrl))
})

router.post('/admin/images', imageUpload.single('image'), async (request, response) => {
  if (!request.file) throw new HttpError(400, 'Aucune image reçue (champ « image »).')
  try {
    const data = validate(request.body, {
      alt: { type: 'string', max: 255 },
      projectId: { type: 'int', min: 1 },
      position: { type: 'int', default: 0 },
    })
    const result = await query(
      `INSERT INTO images (filename, original_name, alt, mime_type, size_bytes, project_id, position)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        request.file.filename,
        request.file.originalname.slice(0, 255),
        data.alt,
        request.file.mimetype,
        request.file.size,
        data.projectId,
        data.position,
      ],
    )
    const image = await queryOne(`SELECT ${IMAGE_SELECT} FROM images WHERE id = ?`, [result.insertId])
    response.status(201).json(withUrl(image))
  } catch (error) {
    await removeUpload(request.file.filename)
    throw error
  }
})

router.put('/admin/images/:id', async (request, response) => {
  const id = parseId(request.params.id)
  const data = validate(
    request.body,
    { alt: { type: 'string', max: 255 }, projectId: { type: 'int', min: 1 }, position: { type: 'int' } },
    { partial: true },
  )
  const columns = { alt: 'alt', projectId: 'project_id', position: 'position' }
  const keys = Object.keys(data)
  if (keys.length > 0) {
    await query(`UPDATE images SET ${keys.map((key) => `${columns[key]} = ?`).join(', ')} WHERE id = ?`, [
      ...keys.map((key) => data[key]),
      id,
    ])
  }
  const image = await queryOne(`SELECT ${IMAGE_SELECT} FROM images WHERE id = ?`, [id])
  if (!image) throw notFound('Image')
  response.json(withUrl(image))
})

router.delete('/admin/images/:id', async (request, response) => {
  const id = parseId(request.params.id)
  const image = await queryOne('SELECT filename FROM images WHERE id = ?', [id])
  if (!image) throw notFound('Image')
  await query('DELETE FROM images WHERE id = ?', [id])
  await removeUpload(image.filename)
  response.status(204).end()
})

// Profil ------------------------------------------------------------------
const profileSchema = {
  fullName: { type: 'string', max: 120 },
  jobTitle: { type: 'string', max: 160 },
  tagline: { type: 'string', max: 255 },
  about: { type: 'text', max: 5000 },
  email: { type: 'string', max: 190 },
  phone: { type: 'string', max: 40 },
  location: { type: 'string', max: 120 },
  githubUrl: { type: 'url' },
  linkedinUrl: { type: 'url' },
  avatarUrl: { type: 'url' },
}
const profileColumns = {
  fullName: 'full_name', jobTitle: 'job_title', tagline: 'tagline', about: 'about', email: 'email',
  phone: 'phone', location: 'location', githubUrl: 'github_url', linkedinUrl: 'linkedin_url',
  avatarUrl: 'avatar_url',
}

router.get('/admin/profile', async (request, response) => {
  response.json(await getProfile())
})

router.put('/admin/profile', async (request, response) => {
  const data = validate(request.body, profileSchema, { partial: true })
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    throw new HttpError(422, 'Certains champs sont invalides.', { email: 'Adresse e-mail invalide.' })
  }
  const keys = Object.keys(data)
  if (keys.length > 0) {
    const columns = keys.map((key) => profileColumns[key])
    await query(
      `INSERT INTO profile (id, ${columns.join(', ')}) VALUES (1, ${keys.map(() => '?').join(', ')})
       ON DUPLICATE KEY UPDATE ${columns.map((column) => `${column} = VALUES(${column})`).join(', ')}`,
      keys.map((key) => data[key]),
    )
  }
  response.json(await getProfile())
})

router.post('/admin/profile/cv', pdfUpload.single('cv'), async (request, response) => {
  if (!request.file) throw new HttpError(400, 'Aucun PDF reçu (champ « cv »).')
  const { cvFile: previous } = await getProfile()
  await query(
    'INSERT INTO profile (id, cv_file) VALUES (1, ?) ON DUPLICATE KEY UPDATE cv_file = VALUES(cv_file)',
    [request.file.filename],
  )
  if (previous && previous !== request.file.filename) await removeUpload(previous)
  response.json(await getProfile())
})

router.delete('/admin/profile/cv', async (request, response) => {
  const { cvFile } = await getProfile()
  await query("UPDATE profile SET cv_file = '' WHERE id = 1")
  await removeUpload(cvFile)
  response.json(await getProfile())
})

// Activités (la liste complète est remplacée à chaque enregistrement) ----
const activitySchema = {
  title: { type: 'string', required: true, max: 160 },
  organization: { type: 'string', max: 160 },
  period: { type: 'string', max: 80 },
  description: { type: 'text', max: 5000 },
  url: { type: 'url' },
}

router.get('/admin/activities', async (request, response) => {
  response.json(await listActivities())
})

router.put('/admin/activities', async (request, response) => {
  const items = request.body?.activities
  if (!Array.isArray(items) || items.length > 100) {
    throw new HttpError(422, 'Liste « activities » attendue (100 éléments maximum).')
  }
  const activities = items.map((item, index) => {
    try {
      return validate(item, activitySchema)
    } catch (error) {
      error.message = `Activité n°${index + 1} : ${error.message}`
      throw error
    }
  })
  await transaction(async (connection) => {
    await connection.execute('DELETE FROM activities')
    for (const [position, activity] of activities.entries()) {
      await connection.execute(
        `INSERT INTO activities (title, organization, period, description, url, position)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [activity.title, activity.organization, activity.period, activity.description, activity.url, position + 1],
      )
    }
  })
  response.json(await listActivities())
})

// Messages de contact -----------------------------------------------------
router.get('/admin/messages', async (request, response) => {
  const rows = await query(
    `SELECT id, name, email, subject, body, is_read AS isRead, created_at AS createdAt
       FROM messages ORDER BY created_at DESC, id DESC`,
  )
  response.json(rows.map((row) => ({ ...row, isRead: Boolean(row.isRead) })))
})

router.put('/admin/messages/:id', async (request, response) => {
  const id = parseId(request.params.id)
  const { isRead } = validate(request.body, { isRead: { type: 'bool' } })
  const result = await query('UPDATE messages SET is_read = ? WHERE id = ?', [isRead, id])
  if (result.affectedRows === 0) throw notFound('Message')
  response.json({ id, isRead: Boolean(isRead) })
})

router.delete('/admin/messages/:id', async (request, response) => {
  const result = await query('DELETE FROM messages WHERE id = ?', [parseId(request.params.id)])
  if (result.affectedRows === 0) throw notFound('Message')
  response.status(204).end()
})

export default router
