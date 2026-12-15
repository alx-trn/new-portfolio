import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { HttpError } from '../utils/http.js'

export const SESSION_COOKIE = 'portfolio_session'

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: config.isProduction,
  path: '/',
}

export function createSession(response, user) {
  const token = jwt.sign({ sub: user.id, email: user.email }, config.jwtSecret, {
    expiresIn: config.sessionDuration,
  })
  response.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: config.sessionDuration * 1000 })
}

export function clearSession(response) {
  response.clearCookie(SESSION_COOKIE, cookieOptions)
}

/** Lit la session si elle existe, sans bloquer la requête. */
export function readSession(request) {
  const token = request.cookies?.[SESSION_COOKIE]
  if (!token) return null
  try {
    const payload = jwt.verify(token, config.jwtSecret)
    return { id: payload.sub, email: payload.email }
  } catch {
    return null
  }
}

/** Bloque la requête si l'administrateur n'est pas connecté. */
export function requireAuth(request, response, next) {
  const user = readSession(request)
  if (!user) {
    next(new HttpError(401, 'Authentification requise.'))
    return
  }
  request.user = user
  next()
}
