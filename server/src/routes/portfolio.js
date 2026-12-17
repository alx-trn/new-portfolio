import fs from 'node:fs'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { query } from '../db.js'
import { uploadPath } from '../middleware/upload.js'
import { sendContactEmail } from '../services/mailer.js'
import { getProfile, listActivities, listCategories, listSkills } from '../services/profile.js'
import { getProject, getSiblings, listProjects } from '../services/projects.js'
import { notFound, parseId } from '../utils/http.js'
import { validate } from '../utils/validate.js'

const router = Router()

router.get('/portfolio', async (request, response) => {
  const [profile, skills, activities, categories, projects] = await Promise.all([
    getProfile(),
    listSkills(),
    listActivities(),
    listCategories(),
    listProjects(),
  ])
  const { cvFile, ...publicProfile } = profile
  response.json({
    profile: { ...publicProfile, hasCv: Boolean(cvFile) },
    skills,
    activities,
    categories,
    featuredProjects: projects.filter((project) => project.featured).slice(0, 6),
    projectCount: projects.length,
  })
})

router.get('/projects', async (request, response) => {
  const [projects, categories] = await Promise.all([listProjects(), listCategories()])
  response.json({ projects, categories })
})

router.get('/projects/:id', async (request, response) => {
  const id = parseId(request.params.id)
  const project = await getProject(id)
  if (!project) throw notFound('Projet')
  response.json({ project, ...(await getSiblings(id)) })
})

router.get('/cv', async (request, response) => {
  const { cvFile, fullName } = await getProfile()
  if (!cvFile || !fs.existsSync(uploadPath(cvFile))) throw notFound('CV')

  const downloadName = `CV${fullName ? ` - ${fullName}` : ''}.pdf`.replace(/[^\p{L}\p{N} ._-]/gu, '')
  const disposition = request.query.download ? 'attachment' : 'inline'
  response.setHeader('Content-Type', 'application/pdf')
  response.setHeader(
    'Content-Disposition',
    `${disposition}; filename="cv.pdf"; filename*=UTF-8''${encodeURIComponent(downloadName)}`,
  )
  response.sendFile(uploadPath(cvFile))
})

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Trop de messages envoyés. Réessayez dans quelques minutes.' },
})

router.post('/contact', contactLimiter, async (request, response) => {
  // Champ « website » invisible : rempli uniquement par les robots.
  if (request.body?.website) {
    response.status(201).json({ ok: true })
    return
  }
  const data = validate(request.body, {
    name: { type: 'string', required: true, max: 120 },
    email: { type: 'email', required: true, max: 190 },
    subject: { type: 'string', max: 160 },
    message: { type: 'text', required: true, max: 5000 },
  })
  // 1. Le message est toujours enregistré (visible dans Administration → Messages).
  await query('INSERT INTO messages (name, email, subject, body) VALUES (?, ?, ?, ?)', [
    data.name,
    data.email,
    data.subject,
    data.message,
  ])
  // 2. Une copie est envoyée par e-mail si l'API est configurée ; un échec n'empêche pas l'enregistrement.
  void sendContactEmail(data)
  response.status(201).json({ ok: true })
})

export default router
