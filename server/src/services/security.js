import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import QRCode from 'qrcode'
import { config } from '../config.js'

// Sécurité de la connexion à l'administration :
//  - verrouillage du compte après plusieurs échecs (quelle que soit l'adresse IP) ;
//  - double authentification par code à 6 chiffres (TOTP, RFC 6238), compatible
//    avec Google Authenticator, Microsoft Authenticator, 2FAS, etc.
// L'état est conservé dans server/data/security.json (ignoré par Git), pour ne pas
// modifier le schéma de la base de données.

const FILE = path.join(config.paths.data, 'security.json')

const MAX_FAILURES = 5 // échecs avant verrouillage
const BASE_LOCK_MS = 15 * 60 * 1000 // 15 minutes, doublé à chaque nouveau verrouillage
const MAX_LOCK_MS = 24 * 60 * 60 * 1000 // 24 heures au maximum
const MAX_ENTRIES = 1000 // limite le nombre d'adresses suivies

const DEFAULT_STATE = { twoFactor: { enabled: false, secret: null, pendingSecret: null, lastCounter: null }, lockouts: {} }

let state = load()

function load() {
  try {
    const saved = JSON.parse(fs.readFileSync(FILE, 'utf8'))
    return { ...DEFAULT_STATE, ...saved, twoFactor: { ...DEFAULT_STATE.twoFactor, ...saved.twoFactor } }
  } catch {
    return structuredClone(DEFAULT_STATE)
  }
}

function save() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true })
  fs.writeFileSync(FILE, JSON.stringify(state, null, 2), { mode: 0o600 })
}

// Verrouillage -----------------------------------------------------------------

const keyFor = (email) => String(email ?? '').trim().toLowerCase()

/** Millisecondes restantes de verrouillage pour cet e-mail (0 si libre). */
export function lockRemaining(email) {
  state = load() // relu à chaque fois : prend en compte le script de secours sans redémarrage
  const entry = state.lockouts[keyFor(email)]
  if (!entry?.lockedUntil) return 0
  return Math.max(0, entry.lockedUntil - Date.now())
}

/** Enregistre un échec ; renvoie la durée de verrouillage si le compte vient d'être bloqué. */
export function registerFailure(email) {
  state = load() // relu à chaque fois : prend en compte le script de secours sans redémarrage
  const key = keyFor(email)
  const entry = state.lockouts[key] ?? { failures: 0, level: 0, lockedUntil: 0 }
  entry.failures += 1
  entry.updatedAt = Date.now()
  let lockedFor = 0
  if (entry.failures >= MAX_FAILURES) {
    entry.level += 1
    lockedFor = Math.min(BASE_LOCK_MS * 2 ** (entry.level - 1), MAX_LOCK_MS)
    entry.lockedUntil = Date.now() + lockedFor
    entry.failures = 0
  }
  state.lockouts[key] = entry
  prune()
  save()
  return lockedFor
}

/** Connexion réussie : on oublie les échecs passés. */
export function registerSuccess(email) {
  state = load() // relu à chaque fois : prend en compte le script de secours sans redémarrage
  if (state.lockouts[keyFor(email)]) {
    delete state.lockouts[keyFor(email)]
    save()
  }
}

/** Débloque un compte (ou tous, sans argument). */
export function unlock(email) {
  state = load() // relu à chaque fois : prend en compte le script de secours sans redémarrage
  if (email) delete state.lockouts[keyFor(email)]
  else state.lockouts = {}
  save()
}

function prune() {
  const keys = Object.keys(state.lockouts)
  if (keys.length <= MAX_ENTRIES) return
  keys
    .filter((key) => lockRemaining(key) === 0)
    .sort((a, b) => (state.lockouts[a].updatedAt ?? 0) - (state.lockouts[b].updatedAt ?? 0))
    .slice(0, keys.length - MAX_ENTRIES)
    .forEach((key) => delete state.lockouts[key])
}

export function formatDuration(ms) {
  const minutes = Math.ceil(ms / 60000)
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''}`
  const hours = Math.ceil(minutes / 60)
  return `${hours} heure${hours > 1 ? 's' : ''}`
}

// Double authentification (TOTP) ---------------------------------------------

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function base32Encode(buffer) {
  let bits = ''
  for (const byte of buffer) bits += byte.toString(2).padStart(8, '0')
  let output = ''
  for (let index = 0; index < bits.length; index += 5) {
    output += BASE32[parseInt(bits.slice(index, index + 5).padEnd(5, '0'), 2)]
  }
  return output
}

function base32Decode(text) {
  let bits = ''
  for (const char of text.replace(/=+$/, '').toUpperCase()) {
    const value = BASE32.indexOf(char)
    if (value === -1) continue
    bits += value.toString(2).padStart(5, '0')
  }
  const bytes = []
  for (let index = 0; index + 8 <= bits.length; index += 8) bytes.push(parseInt(bits.slice(index, index + 8), 2))
  return Buffer.from(bytes)
}

/** Code à 6 chiffres pour un compteur donné (RFC 4226). */
export function hotp(secret, counter) {
  const buffer = Buffer.alloc(8)
  buffer.writeBigUInt64BE(BigInt(counter))
  const hmac = crypto.createHmac('sha1', base32Decode(secret)).update(buffer).digest()
  const offset = hmac[hmac.length - 1] & 0xf
  const code = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000
  return String(code).padStart(6, '0')
}

const currentCounter = () => Math.floor(Date.now() / 1000 / 30)

/** Vérifie un code (tolère ±30 s de décalage d'horloge). Renvoie le compteur reconnu ou null. */
function matchCode(secret, code) {
  const clean = String(code ?? '').replace(/\s+/g, '')
  if (!/^\d{6}$/.test(clean)) return null
  const now = currentCounter()
  for (const counter of [now - 1, now, now + 1]) {
    const expected = hotp(secret, counter)
    if (crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(clean))) return counter
  }
  return null
}

export function twoFactorEnabled() {
  state = load() // relu à chaque fois : prend en compte le script de secours sans redémarrage
  return Boolean(state.twoFactor.enabled && state.twoFactor.secret)
}

/** Démarre l'activation : nouveau secret + QR code à scanner. */
export async function startTwoFactorSetup(email) {
  state = load() // relu à chaque fois : prend en compte le script de secours sans redémarrage
  const secret = base32Encode(crypto.randomBytes(20))
  state.twoFactor.pendingSecret = secret
  save()
  const label = encodeURIComponent(`Portfolio:${email}`)
  const otpauthUrl = `otpauth://totp/${label}?secret=${secret}&issuer=Portfolio&algorithm=SHA1&digits=6&period=30`
  const qrCode = await QRCode.toDataURL(otpauthUrl, { margin: 1, width: 220 })
  return { secret, otpauthUrl, qrCode }
}

/** Termine l'activation si le code saisi correspond au secret en attente. */
export function confirmTwoFactorSetup(code) {
  state = load() // relu à chaque fois : prend en compte le script de secours sans redémarrage
  const secret = state.twoFactor.pendingSecret
  if (!secret) return false
  const counter = matchCode(secret, code)
  if (counter === null) return false
  state.twoFactor = { enabled: true, secret, pendingSecret: null, lastCounter: counter }
  save()
  return true
}

/** Vérifie un code de connexion ; un même code ne peut servir qu'une fois. */
export function verifyTwoFactorCode(code) {
  state = load() // relu à chaque fois : prend en compte le script de secours sans redémarrage
  if (!twoFactorEnabled()) return false
  const counter = matchCode(state.twoFactor.secret, code)
  if (counter === null || (state.twoFactor.lastCounter !== null && counter <= state.twoFactor.lastCounter)) return false
  state.twoFactor.lastCounter = counter
  save()
  return true
}

export function disableTwoFactor() {
  state.twoFactor = { ...DEFAULT_STATE.twoFactor }
  save()
}
