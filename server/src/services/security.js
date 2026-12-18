import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import QRCode from 'qrcode'
import { config } from '../config.js'

const FILE = path.join(config.paths.data, 'security.json')

const MAX_FAILURES = 5
const BASE_LOCK_MS = 15 * 60 * 1000
const MAX_LOCK_MS = 24 * 60 * 60 * 1000
const MAX_ENTRIES = 1000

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

const keyFor = (email) => String(email ?? '').trim().toLowerCase()

export function lockRemaining(email) {
  state = load()
  const entry = state.lockouts[keyFor(email)]
  if (!entry?.lockedUntil) return 0
  return Math.max(0, entry.lockedUntil - Date.now())
}

export function registerFailure(email) {
  state = load()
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

export function registerSuccess(email) {
  state = load()
  if (state.lockouts[keyFor(email)]) {
    delete state.lockouts[keyFor(email)]
    save()
  }
}

export function unlock(email) {
  state = load()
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

export function hotp(secret, counter) {
  const buffer = Buffer.alloc(8)
  buffer.writeBigUInt64BE(BigInt(counter))
  const hmac = crypto.createHmac('sha1', base32Decode(secret)).update(buffer).digest()
  const offset = hmac[hmac.length - 1] & 0xf
  const code = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000
  return String(code).padStart(6, '0')
}

const currentCounter = () => Math.floor(Date.now() / 1000 / 30)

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
  state = load()
  return Boolean(state.twoFactor.enabled && state.twoFactor.secret)
}

export async function startTwoFactorSetup(email) {
  state = load()
  const secret = base32Encode(crypto.randomBytes(20))
  state.twoFactor.pendingSecret = secret
  save()
  const label = encodeURIComponent(`Portfolio:${email}`)
  const otpauthUrl = `otpauth://totp/${label}?secret=${secret}&issuer=Portfolio&algorithm=SHA1&digits=6&period=30`
  const qrCode = await QRCode.toDataURL(otpauthUrl, { margin: 1, width: 220 })
  return { secret, otpauthUrl, qrCode }
}

export function confirmTwoFactorSetup(code) {
  state = load()
  const secret = state.twoFactor.pendingSecret
  if (!secret) return false
  const counter = matchCode(secret, code)
  if (counter === null) return false
  state.twoFactor = { enabled: true, secret, pendingSecret: null, lastCounter: counter }
  save()
  return true
}

export function verifyTwoFactorCode(code) {
  state = load()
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
