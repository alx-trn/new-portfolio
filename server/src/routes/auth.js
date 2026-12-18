import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { queryOne } from '../db.js'
import { clearSession, createSession, readSession } from '../middleware/auth.js'
import {
  formatDuration,
  lockRemaining,
  registerFailure,
  registerSuccess,
  twoFactorEnabled,
  verifyTwoFactorCode,
} from '../services/security.js'
import { HttpError } from '../utils/http.js'
import { validate } from '../utils/validate.js'

const router = Router()

const DUMMY_HASH = bcrypt.hashSync('dummy-password', 12)

const TICKET_SECRET = `${config.jwtSecret}:double-authentification`
const TICKET_DURATION = 5 * 60

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.' },
})

function ensureNotLocked(email) {
  const remaining = lockRemaining(email)
  if (remaining > 0) {
    throw new HttpError(429, `Compte temporairement verrouillé après plusieurs échecs. Réessayez dans ${formatDuration(remaining)}.`)
  }
}

function failure(email, message) {
  const lockedFor = registerFailure(email)
  if (lockedFor > 0) {
    throw new HttpError(429, `Trop d’échecs : compte verrouillé pendant ${formatDuration(lockedFor)}.`)
  }
  throw new HttpError(401, message)
}

function openSession(response, user) {
  registerSuccess(user.email)
  createSession(response, user)
  response.json({ user: { id: user.id, email: user.email } })
}

router.post('/auth/login', loginLimiter, async (request, response) => {
  const { email, password } = validate(request.body, {
    email: { type: 'email', required: true },
    password: { type: 'string', required: true, max: 200 },
  })
  const normalizedEmail = email.toLowerCase()
  ensureNotLocked(normalizedEmail)

  const user = await queryOne(
    'SELECT id_utilisateur AS id, email, mot_de_passe AS passwordHash FROM utilisateur WHERE email = ?',
    [normalizedEmail],
  )
  const valid = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH)
  if (!user?.passwordHash || !valid) failure(normalizedEmail, 'E-mail ou mot de passe incorrect.')

  if (twoFactorEnabled()) {
    const ticket = jwt.sign({ sub: user.id, email: user.email }, TICKET_SECRET, { expiresIn: TICKET_DURATION })
    response.json({ twoFactor: true, ticket })
    return
  }
  openSession(response, user)
})

router.post('/auth/login/code', loginLimiter, async (request, response) => {
  const { ticket, code } = validate(request.body, {
    ticket: { type: 'string', required: true, max: 2000 },
    code: { type: 'string', required: true, max: 10 },
  })
  let payload
  try {
    payload = jwt.verify(ticket, TICKET_SECRET)
  } catch {
    throw new HttpError(401, 'Session de connexion expirée : saisissez à nouveau votre mot de passe.')
  }
  ensureNotLocked(payload.email)
  if (!verifyTwoFactorCode(code)) failure(payload.email, 'Code incorrect ou expiré.')
  openSession(response, { id: payload.sub, email: payload.email })
})

router.post('/auth/logout', (request, response) => {
  clearSession(response)
  response.json({ ok: true })
})

router.get('/auth/me', (request, response) => {
  response.json({ user: readSession(request) })
})

export default router
