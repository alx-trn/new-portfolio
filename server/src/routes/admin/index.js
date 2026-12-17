import { Router } from 'express'
import { query, queryOne, transaction } from '../../db.js'
import { config } from '../../config.js'
import { requireAuth } from '../../middleware/auth.js'
import { imageUpload, pdfUpload, removeUpload } from '../../middleware/upload.js'
import { buildTestEmail, mailProvider, sendMail } from '../../services/mailer.js'
import {
  confirmTwoFactorSetup,
  disableTwoFactor,
  startTwoFactorSetup,
  twoFactorEnabled,
  verifyTwoFactorCode,
} from '../../services/security.js'
import { getProject, listProjects } from '../../services/projects.js'
import { captureSite } from '../../services/screenshots.js'
import { HttpError, notFound, parseId } from '../../utils/http.js'
import { validate } from '../../utils/validate.js'
import { crudRouter } from './crud.js'

const router = Router()
router.use('/admin', requireAuth)

const uploadUrl = (filename) => `/uploads/${filename}`
// Seuls les fichiers téléversés (/uploads/…) sont supprimés du disque, jamais une adresse externe.
const removeLocal = (link) => (link?.startsWith('/uploads/') ? removeUpload(link) : undefined)

// Tableau de bord ---------------------------------------------------------
router.get('/admin/dashboard', async (request, response) => {
  const counts = await queryOne(`
    SELECT
      (SELECT COUNT(*) FROM projet)     AS projects,
      (SELECT COUNT(*) FROM categorie)  AS categories,
      (SELECT COUNT(*) FROM competence) AS skills,
      (SELECT COUNT(*) FROM label)      AS labels,
      (SELECT COUNT(*) FROM image)      AS images,
      (SELECT COUNT(*) FROM message)    AS messages`)
  const latestMessages = await query(
    `SELECT id_message AS id, nom AS name, email, date_envoi AS createdAt
       FROM message ORDER BY date_envoi DESC, id_message DESC LIMIT 5`,
  )
  const stats = Object.fromEntries(Object.entries(counts).map(([key, value]) => [key, Number(value)]))
  response.json({ stats, latestMessages, user: request.user })
})

// Projets -----------------------------------------------------------------
const projectSchema = {
  title: { type: 'string', required: true, max: 150 },
  description: { type: 'text' },
  githubUrl: { type: 'url', default: null },
  siteUrl: { type: 'url', default: null },
  date: { type: 'date', default: null },
  categoryId: { type: 'int', min: 1, required: true },
  labelIds: { type: 'ids' },
  skillIds: { type: 'ids' },
}
const projectColumns = {
  title: 'titre',
  description: 'description',
  githubUrl: 'lien_github',
  siteUrl: 'lien_site',
  date: 'date_realisation',
  categoryId: 'categorie_id',
}

async function replaceLinks(connection, table, column, projectId, ids) {
  if (ids === undefined) return
  await connection.execute(`DELETE FROM ${table} WHERE projet_id = ?`, [projectId])
  for (const id of ids) {
    await connection.execute(`INSERT INTO ${table} (projet_id, ${column}) VALUES (?, ?)`, [projectId, id])
  }
}

async function saveProject(connection, id, data, userId) {
  const { labelIds, skillIds, ...fields } = data
  const keys = Object.keys(fields)
  let projectId = id

  if (id === null) {
    // Association « Publie » : le projet est publié par l'utilisateur connecté.
    const [result] = await connection.execute(
      `INSERT INTO projet (${keys.map((key) => projectColumns[key]).join(', ')}, utilisateur_id)
       VALUES (${keys.map(() => '?').join(', ')}, ?)`,
      [...keys.map((key) => fields[key]), userId],
    )
    projectId = result.insertId
  } else if (keys.length > 0) {
    const [result] = await connection.execute(
      `UPDATE projet SET ${keys.map((key) => `${projectColumns[key]} = ?`).join(', ')} WHERE id_projet = ?`,
      [...keys.map((key) => fields[key]), id],
    )
    if (result.affectedRows === 0) throw notFound('Projet')
  }

  await replaceLinks(connection, 'projet_label', 'label_id', projectId, labelIds)
  await replaceLinks(connection, 'projet_competence', 'competence_id', projectId, skillIds)
  return projectId
}

router.get('/admin/projects', async (request, response) => {
  response.json(await listProjects())
})

router.get('/admin/projects/:id', async (request, response) => {
  const project = await getProject(parseId(request.params.id))
  if (!project) throw notFound('Projet')
  response.json(project)
})

router.post('/admin/projects', async (request, response) => {
  const data = validate(request.body, projectSchema)
  const id = await transaction((connection) => saveProject(connection, null, data, request.user.id))
  response.status(201).json(await getProject(id))
})

router.put('/admin/projects/:id', async (request, response) => {
  const id = parseId(request.params.id)
  const data = validate(request.body, projectSchema, { partial: true })
  await transaction((connection) => saveProject(connection, id, data, request.user.id))
  const project = await getProject(id)
  if (!project) throw notFound('Projet')
  response.json(project)
})

router.delete('/admin/projects/:id', async (request, response) => {
  const id = parseId(request.params.id)
  const images = await query('SELECT chemin FROM image WHERE projet_id = ?', [id])
  // Les images et les liens (labels, compétences) sont supprimés en cascade.
  const result = await query('DELETE FROM projet WHERE id_projet = ?', [id])
  if (result.affectedRows === 0) throw notFound('Projet')
  await Promise.all(images.map((image) => removeLocal(image.chemin)))
  response.status(204).end()
})

// Captures automatiques du site en ligne d'un projet -----------------------------
router.post('/admin/projects/:id/screenshots', async (request, response) => {
  const id = parseId(request.params.id)
  const project = await getProject(id)
  if (!project) throw notFound('Projet')
  if (!project.siteUrl) throw new HttpError(422, 'Renseignez d’abord le lien du site en ligne.')

  const shots = await captureSite(project.siteUrl)
  for (const shot of shots) {
    await query('INSERT INTO image (chemin, alt, projet_id) VALUES (?, ?, ?)', [
      uploadUrl(shot.filename),
      `${project.title} — ${shot.label}`.slice(0, 255),
      id,
    ])
  }
  response.json(await getProject(id))
})

// Catégories, compétences, labels ---------------------------------------
router.use(
  crudRouter({
    path: '/admin/categories',
    table: 'categorie',
    idColumn: 'id_categorie',
    select: 'id_categorie AS id, nom AS name',
    orderBy: 'nom',
    label: 'Catégorie',
    schema: { name: { type: 'string', required: true, max: 100 } },
    columns: { name: 'nom' },
  }),
)

router.use(
  crudRouter({
    path: '/admin/skills',
    table: 'competence',
    idColumn: 'id_competence',
    select: 'id_competence AS id, nom AS name, niveau AS level',
    orderBy: 'id_competence',
    label: 'Compétence',
    schema: {
      name: { type: 'string', required: true, max: 100 },
      level: { type: 'string', max: 50, default: null },
    },
    columns: { name: 'nom', level: 'niveau' },
  }),
)

router.use(
  crudRouter({
    path: '/admin/labels',
    table: 'label',
    idColumn: 'id_label',
    select: 'id_label AS id, nom AS name',
    orderBy: 'nom',
    label: 'Label',
    schema: { name: { type: 'string', required: true, max: 100 } },
    columns: { name: 'nom' },
  }),
)

// Images (association « Contient » : chaque image appartient à un projet) --
const IMAGE_SELECT = `i.id_image AS id, i.chemin AS url, i.alt, i.projet_id AS projectId, p.titre AS projectTitle
  FROM image i JOIN projet p ON p.id_projet = i.projet_id`

router.get('/admin/images', async (request, response) => {
  response.json(await query(`SELECT ${IMAGE_SELECT} ORDER BY i.id_image DESC`))
})

router.post('/admin/images', imageUpload.single('image'), async (request, response) => {
  if (!request.file) throw new HttpError(400, 'Aucune image reçue (champ « image »).')
  try {
    const data = validate(request.body, {
      alt: { type: 'string', max: 255, default: null },
      projectId: { type: 'int', min: 1, required: true },
    })
    const result = await query('INSERT INTO image (chemin, alt, projet_id) VALUES (?, ?, ?)', [
      uploadUrl(request.file.filename),
      data.alt,
      data.projectId,
    ])
    response.status(201).json(await queryOne(`SELECT ${IMAGE_SELECT} WHERE i.id_image = ?`, [result.insertId]))
  } catch (error) {
    await removeUpload(request.file.filename)
    throw error
  }
})

router.put('/admin/images/:id', async (request, response) => {
  const id = parseId(request.params.id)
  const data = validate(
    request.body,
    { alt: { type: 'string', max: 255 }, projectId: { type: 'int', min: 1 } },
    { partial: true },
  )
  const columns = { alt: 'alt', projectId: 'projet_id' }
  const keys = Object.keys(data).filter((key) => !(key === 'projectId' && data[key] === null))
  if (keys.length > 0) {
    await query(`UPDATE image SET ${keys.map((key) => `${columns[key]} = ?`).join(', ')} WHERE id_image = ?`, [
      ...keys.map((key) => data[key]),
      id,
    ])
  }
  const image = await queryOne(`SELECT ${IMAGE_SELECT} WHERE i.id_image = ?`, [id])
  if (!image) throw notFound('Image')
  response.json(image)
})

router.delete('/admin/images/:id', async (request, response) => {
  const id = parseId(request.params.id)
  const image = await queryOne('SELECT chemin FROM image WHERE id_image = ?', [id])
  if (!image) throw notFound('Image')
  await query('DELETE FROM image WHERE id_image = ?', [id])
  await removeLocal(image.chemin)
  response.status(204).end()
})

// Profil (table utilisateur) -------------------------------------------------
const profileSchema = {
  firstName: { type: 'string', required: true, max: 100 },
  lastName: { type: 'string', required: true, max: 100 },
  email: { type: 'email', required: true, max: 255 },
  about: { type: 'text', max: 5000, default: null },
  githubUrl: { type: 'url', default: null },
  linkedinUrl: { type: 'url', default: null },
  avatarUrl: { type: 'url', default: null },
  cvLink: { type: 'url', default: null },
}
const profileColumns = {
  firstName: 'prenom',
  lastName: 'nom',
  email: 'email',
  about: 'description',
  githubUrl: 'lien_github',
  siteUrl: 'lien_site',
  linkedinUrl: 'lien_linkedin',
  avatarUrl: 'image_profil',
  cvLink: 'lien_cv',
}

// L'administrateur connecté modifie son propre profil.
async function getProfileOf(userId) {
  const row = await queryOne(
    `SELECT id_utilisateur AS id, prenom AS firstName, nom AS lastName, email, image_profil AS avatarUrl,
            description AS about, lien_cv AS cvLink, lien_github AS githubUrl, lien_linkedin AS linkedinUrl
       FROM utilisateur WHERE id_utilisateur = ?`,
    [userId],
  )
  if (!row) throw notFound('Utilisateur')
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, value ?? '']))
}

async function updateProfile(userId, data) {
  const keys = Object.keys(data)
  if (keys.length === 0) return
  await query(
    `UPDATE utilisateur SET ${keys.map((key) => `${profileColumns[key]} = ?`).join(', ')} WHERE id_utilisateur = ?`,
    [...keys.map((key) => data[key]), userId],
  )
}

router.get('/admin/profile', async (request, response) => {
  response.json(await getProfileOf(request.user.id))
})

router.put('/admin/profile', async (request, response) => {
  const data = validate(request.body, profileSchema, { partial: true })
  if (data.email) data.email = data.email.toLowerCase()
  await updateProfile(request.user.id, data)
  response.json(await getProfileOf(request.user.id))
})

router.post('/admin/profile/avatar', imageUpload.single('image'), async (request, response) => {
  if (!request.file) throw new HttpError(400, 'Aucune image reçue (champ « image »).')
  const { avatarUrl: previous } = await getProfileOf(request.user.id)
  await updateProfile(request.user.id, { avatarUrl: uploadUrl(request.file.filename) })
  await removeLocal(previous)
  response.json(await getProfileOf(request.user.id))
})

router.post('/admin/profile/cv', pdfUpload.single('cv'), async (request, response) => {
  if (!request.file) throw new HttpError(400, 'Aucun PDF reçu (champ « cv »).')
  const { cvLink: previous } = await getProfileOf(request.user.id)
  await updateProfile(request.user.id, { cvLink: uploadUrl(request.file.filename) })
  await removeLocal(previous)
  response.json(await getProfileOf(request.user.id))
})

router.delete('/admin/profile/cv', async (request, response) => {
  const { cvLink } = await getProfileOf(request.user.id)
  await updateProfile(request.user.id, { cvLink: null })
  await removeLocal(cvLink)
  response.json(await getProfileOf(request.user.id))
})

// Messages de contact (reçus par l'utilisateur connecté) ---------------------
router.get('/admin/messages', async (request, response) => {
  response.json(
    await query(
      `SELECT id_message AS id, nom AS name, email, contenu AS body, date_envoi AS createdAt
         FROM message WHERE utilisateur_id = ? ORDER BY date_envoi DESC, id_message DESC`,
      [request.user.id],
    ),
  )
})

router.delete('/admin/messages/:id', async (request, response) => {
  const result = await query('DELETE FROM message WHERE id_message = ? AND utilisateur_id = ?', [
    parseId(request.params.id),
    request.user.id,
  ])
  if (result.affectedRows === 0) throw notFound('Message')
  response.status(204).end()
})

// Envoi des e-mails de contact : état et e-mail de test ---------------------
router.get('/admin/mail', (request, response) => {
  response.json({ provider: mailProvider(), to: config.mail.to || null })
})

router.post('/admin/mail/test', async (request, response) => {
  const result = await sendMail(buildTestEmail())
  if (!result.ok) throw new HttpError(502, `L’e-mail de test n’a pas pu être envoyé : ${result.error}`)
  response.json({ ok: true, to: config.mail.to })
})

// Double authentification (code à 6 chiffres) ---------------------------------
const codeSchema = { code: { type: 'string', required: true, max: 10 } }

router.get('/admin/2fa', (request, response) => {
  response.json({ enabled: twoFactorEnabled() })
})

router.post('/admin/2fa/setup', async (request, response) => {
  if (twoFactorEnabled()) throw new HttpError(409, 'La double authentification est déjà activée.')
  response.json(await startTwoFactorSetup(request.user.email))
})

router.post('/admin/2fa/enable', (request, response) => {
  const { code } = validate(request.body, codeSchema)
  if (!confirmTwoFactorSetup(code)) throw new HttpError(422, 'Code incorrect : vérifiez l’heure de votre téléphone et réessayez.')
  response.json({ enabled: true })
})

router.post('/admin/2fa/disable', (request, response) => {
  const { code } = validate(request.body, codeSchema)
  if (!verifyTwoFactorCode(code)) throw new HttpError(422, 'Code incorrect ou déjà utilisé.')
  disableTwoFactor()
  response.json({ enabled: false })
})

export default router
