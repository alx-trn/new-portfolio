import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { Router } from 'express'
import { config } from '../config.js'
import { listProjects } from '../services/projects.js'
import { portfolioPayload, projectPayload, projectsPayload } from '../services/publicData.js'

const router = Router()
const STATIC_PAGES = ['/', '/projets', '/cv', '/contact']

let templateCache = null
let rendererPromise = null

function siteUrlFor(request) {
  return config.siteUrl || `${request.protocol}://${request.get('host')}`
}

function template() {
  if (!templateCache || !config.isProduction) {
    templateCache = fs.readFileSync(path.join(config.paths.clientDist, 'index.html'), 'utf8')
  }
  return templateCache
}

function renderer() {
  if (!rendererPromise) {
    rendererPromise = fs.existsSync(config.paths.clientSsr)
      ? import(pathToFileURL(config.paths.clientSsr).href).catch((error) => {
          console.error('Rendu des pages indisponible :', error.message)
          return null
        })
      : Promise.resolve(null)
  }
  return rendererPromise
}

function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, (char) => `&#${char.charCodeAt(0)};`)
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

export function canonicalRedirect(request, response, next) {
  if ((request.method !== 'GET' && request.method !== 'HEAD') || /^\/(api|uploads)(\/|$)/.test(request.path)) {
    next()
    return
  }

  const [pathname, ...rest] = request.originalUrl.split('?')
  const search = rest.length > 0 ? `?${rest.join('?')}` : ''
  let target = null

  if (pathname.length > 1 && pathname.endsWith('/')) {
    target = `${pathname.replace(/\/+$/, '') || '/'}${search}`
  }

  if (config.siteUrl && config.isProduction) {
    const wanted = new URL(config.siteUrl)
    const forwardedProto = request.get('x-forwarded-proto')?.split(',')[0].trim()
    const wrongHost = request.get('host') !== wanted.host
    const wrongProtocol = forwardedProto && `${forwardedProto}:` !== wanted.protocol
    if (wrongHost || wrongProtocol) target = `${config.siteUrl}${target ?? request.originalUrl}`
  }

  if (target) {
    response.redirect(301, target)
    return
  }
  next()
}

router.get('/robots.txt', (request, response) => {
  const site = siteUrlFor(request)
  response.type('text/plain').send(['User-agent: *', 'Disallow: /api/', '', `Sitemap: ${site}/sitemap.xml`, ''].join('\n'))
})

router.get('/sitemap.xml', async (request, response) => {
  const site = siteUrlFor(request)
  const projects = await listProjects()
  const urls = [...STATIC_PAGES, ...projects.map((project) => `/projets/${project.id}`)]
  const body = urls.map((url) => `  <url>\n    <loc>${escapeXml(`${site}${url}`)}</loc>\n  </url>`).join('\n')
  response
    .type('application/xml')
    .set('Cache-Control', 'no-cache')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`)
})

async function loadEntry(loader) {
  try {
    const data = await loader()
    return data ? { data } : { error: { status: 404, message: 'Projet introuvable.' } }
  } catch (error) {
    console.error('Données de page indisponibles :', error.code ?? error.message)
    return { error: { status: 503, message: 'Base de données indisponible.' } }
  }
}

async function pageData(pathname) {
  const data = { '/portfolio': await loadEntry(portfolioPayload) }
  if (pathname === '/projets') data['/projects'] = await loadEntry(projectsPayload)

  const match = pathname.match(/^\/projets\/([^/]+)$/)
  if (match) {
    let raw = match[1]
    try {
      raw = decodeURIComponent(raw)
    } catch {
      raw = ''
    }
    const key = `/projects/${encodeURIComponent(raw)}`
    const id = Number(raw)
    data[key] =
      Number.isInteger(id) && id > 0
        ? await loadEntry(() => projectPayload(id))
        : { error: { status: 400, message: 'Identifiant invalide.' } }
  }
  return data
}

function sendPlain(response, status = 200) {
  response.status(status).set('Cache-Control', 'no-cache').type('html').send(template())
}

router.get(/^\/(?!api(\/|$)|uploads(\/|$)).*/, async (request, response, next) => {
  if (!fs.existsSync(path.join(config.paths.clientDist, 'index.html'))) {
    next()
    return
  }
  const ssr = await renderer()
  if (!ssr) {
    sendPlain(response)
    return
  }

  const site = siteUrlFor(request)
  const page = template().replace(/\s*<meta name="description"[^>]*>/, '')

  if (/^\/admin(\/|$)/.test(request.path)) {
    response
      .set('X-Robots-Tag', 'noindex, nofollow')
      .set('Cache-Control', 'no-cache')
      .type('html')
      .send(page.replace(/<title>[\s\S]*?<\/title>/, ssr.headHtml(ssr.adminMeta(site))))
    return
  }

  try {
    const data = await pageData(request.path)
    const { html, meta: renderedMeta } = ssr.render(request.originalUrl, { data, siteUrl: site })
    const meta = renderedMeta ?? ssr.notFoundMeta(site, request.path)
    const unavailable = Object.values(data).some((entry) => entry.error?.status >= 500)
    const status = unavailable ? 503 : meta.status

    if (meta.robots.startsWith('noindex')) response.set('X-Robots-Tag', meta.robots)
    response
      .status(status)
      .set('Cache-Control', 'no-cache')
      .type('html')
      .send(
        page
          .replace(/<title>[\s\S]*?<\/title>/, ssr.headHtml(meta))
          .replace(
            '<div id="root"></div>',
            `<div id="root">${html}</div>\n    <script type="application/json" id="initial-data">${safeJson({ siteUrl: site, data })}</script>`,
          ),
      )
  } catch (error) {
    console.error('Rendu de la page impossible :', error)
    sendPlain(response)
  }
})

export default router
