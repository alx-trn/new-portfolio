import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { queryOne } from '../db.js'
import { clearSession, createSession, readSession } from '../middleware/auth.js'
import { HttpError } from '../utils/http.js'
import { validate } from '../utils/validate.js'

const router = Router()

// Empreinte factice : la vérification prend le même temps que l'e-mail existe ou non.
const DUMMY_HASH = bcrypt.hashSync('dummy-password', 12)

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.' },
})

router.post('/auth/login', loginLimiter, async (request, response) => {
  const { email, password } = validate(request.body, {
    email: { type: 'email', required: true },
    password: { type: 'string', required: true, max: 200 },
  })

  const user = await queryOne('SELECT id, email, password_hash FROM users WHERE email = ?', [email.toLowerCase()])
  const valid = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH)

  if (!user || !valid) {
    throw new HttpError(401, 'E-mail ou mot de passe incorrect.')
  }

  createSession(response, user)
  response.json({ user: { id: user.id, email: user.email } })
})

router.post('/auth/logout', (request, response) => {
  clearSession(response)
  response.json({ ok: true })
})

// Renvoie `user: null` (et non une erreur) quand personne n'est connecté.
router.get('/auth/me', (request, response) => {
  response.json({ user: readSession(request) })
})

export default router
