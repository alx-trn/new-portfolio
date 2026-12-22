import crypto from 'node:crypto'
import dns from 'node:dns/promises'
import fs from 'node:fs/promises'
import net from 'node:net'
import { uploadPath } from '../middleware/upload.js'
import { HttpError } from '../utils/http.js'
import { slugify } from '../utils/slug.js'

const SHOTS = [
  { label: 'page d’accueil (ordinateur)', name: 'accueil-ordinateur', viewport: { width: 1440, height: 900, deviceScaleFactor: 1 }, scroll: 0 },
  { label: 'suite de la page (ordinateur)', name: 'suite-ordinateur', viewport: { width: 1440, height: 900, deviceScaleFactor: 1 }, scroll: 900 },
  {
    label: 'version mobile',
    name: 'mobile',
    viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    scroll: 0,
  },
]

const TIMEOUT = 30_000
let busy = false

function isPrivateAddress(address) {
  if (net.isIPv4(address)) {
    const [a, b] = address.split('.').map(Number)
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127)
  }
  const value = address.toLowerCase()
  return value === '::' || value === '::1' || value.startsWith('fc') || value.startsWith('fd') || value.startsWith('fe80') || value.startsWith('::ffff:127.') || value.startsWith('::ffff:10.') || value.startsWith('::ffff:192.168.')
}

export async function assertPublicUrl(rawUrl) {
  let url
  try {
    url = new URL(rawUrl)
  } catch {
    throw new HttpError(422, 'Adresse du site invalide.')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new HttpError(422, 'Le site doit commencer par http:// ou https://.')
  if (process.env.SCREENSHOT_ALLOW_PRIVATE === 'true') return url

  const addresses = await dns.lookup(url.hostname, { all: true }).catch(() => [])
  if (addresses.length === 0) throw new HttpError(422, `Le site ${url.hostname} est introuvable : vérifiez l’adresse.`)
  if (addresses.some(({ address }) => isPrivateAddress(address))) {
    throw new HttpError(422, 'Seuls les sites publics (en ligne) peuvent être capturés.')
  }
  return url
}

async function loadPuppeteer() {
  try {
    return (await import('puppeteer')).default
  } catch {
    throw new HttpError(503, 'Captures indisponibles : lancez « npm install --prefix server » pour installer le navigateur.')
  }
}

export async function captureSite(rawUrl, title = '') {
  if (busy) throw new HttpError(429, 'Une capture est déjà en cours : réessayez dans quelques secondes.')
  const url = await assertPublicUrl(rawUrl)
  const puppeteer = await loadPuppeteer()

  busy = true
  let browser
  const saved = []
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: process.getuid?.() === 0 ? ['--no-sandbox', '--disable-dev-shm-usage'] : [],
    })
    const page = await browser.newPage()
    page.setDefaultTimeout(TIMEOUT)

    for (const shot of SHOTS) {
      await page.setViewport(shot.viewport)
      await page.goto(url.href, { waitUntil: 'networkidle2', timeout: TIMEOUT })
      await new Promise((resolve) => setTimeout(resolve, 800))

      if (shot.scroll > 0) {
        const height = await page.evaluate(() => document.documentElement.scrollHeight)
        if (height < shot.viewport.height + shot.scroll / 2) continue
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), shot.scroll)
        await new Promise((resolve) => setTimeout(resolve, 600))
      }

      const filename = `${[slugify(title, 50), shot.name].filter(Boolean).join('-')}-${crypto.randomBytes(4).toString('hex')}.webp`
      await page.screenshot({ path: uploadPath(filename), type: 'webp', quality: 82 })
      saved.push({ filename, label: shot.label })
    }
    return saved
  } catch (error) {
    await Promise.all(saved.map(({ filename }) => fs.rm(uploadPath(filename), { force: true })))
    if (error instanceof HttpError) throw error
    throw new HttpError(502, `Impossible de capturer le site : ${error.message.split('\n')[0]}`)
  } finally {
    busy = false
    await browser?.close().catch(() => {})
  }
}
