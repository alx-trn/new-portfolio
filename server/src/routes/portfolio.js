import fs from 'node:fs'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { query } from '../db.js'
import { uploadPath } from '../middleware/upload.js'
import { sendContactEmail } from '../services/mailer.js'
import { getOwner, listCategories, listSkills, toPublicProfile } from '../services/utilisateur.js'
import { getProject, getSiblings, listProjects } from '../services/projects.js'
import { HttpError, notFound, parseId } from '../utils/http.js'
import { validate } from '../utils/validate.js'

const router = Router()

router.get('/portfolio', async (request, response) => {
  const [owner, skills, categories, projects] = await Promise.all([
    getOwner(),
    listSkills(),
    listCategories(),
    listProjects(),
  ])
  response.json({
    profile: toPublicProfile(owner),
    skills,
    categories,
    // Les projets les plus récents (par date de réalisation)
    latestProjects: projects.slice(0, 3),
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
  const { cvLink, fullName } = await getOwner()
  if (!cvLink) throw notFound('CV')
  // lien_cv peut pointer vers un fichier téléversé (/uploads/…) ou vers une adresse externe.
  if (/^https?:\/\//i.test(cvLink)) {
    response.redirect(cvLink)
    return
  }
  if (!fs.existsSync(uploadPath(cvLink))) throw notFound('CV')

  const downloadName = `CV${fullName ? ` - ${fullName}` : ''}.pdf`.replace(/[^\p{L}\p{N} ._-]/gu, '')
  const disposition = request.query.download ? 'attachment' : 'inline'
  response.setHeader('Content-Type', 'application/pdf')
  response.setHeader(
    'Content-Disposition',
    `${disposition}; filename="cv.pdf"; filename*=UTF-8''${encodeURIComponent(downloadName)}`,
  )
  response.sendFile(uploadPath(cvLink))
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
    name: { type: 'string', required: true, max: 100 },
    email: { type: 'email', required: true, max: 255 },
    message: { type: 'text', required: true, max: 5000 },
  })
  // Le message est reçu par le propriétaire du portfolio (association « Recoit »).
  const { id: ownerId } = await getOwner()
  if (!ownerId) throw new HttpError(503, 'Le portfolio n’a pas encore d’utilisateur : lancez npm run create-admin.')

  // 1. Le message est toujours enregistré (visible dans Administration → Messages).
  await query('INSERT INTO message (nom, email, contenu, utilisateur_id) VALUES (?, ?, ?, ?)', [
    data.name,
    data.email,
    data.message,
    ownerId,
  ])
  // 2. Une copie est envoyée par e-mail si l'API est configurée ; un échec n'empêche pas l'enregistrement.
  void sendContactEmail(data)
  response.status(201).json({ ok: true })
})

export default router
