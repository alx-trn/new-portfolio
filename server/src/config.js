import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const isProduction = process.env.NODE_ENV === 'production'
const jwtSecret = process.env.JWT_SECRET ?? ''

if (isProduction && (jwtSecret.length < 32 || jwtSecret === 'change-me')) {
  throw new Error('JWT_SECRET doit être défini (32 caractères minimum) en production.')
}

const siteUrl = (process.env.SITE_URL ?? '').trim().replace(/\/+$/, '')

if (siteUrl && !/^https?:\/\/[^/\s]+$/i.test(siteUrl)) {
  throw new Error('SITE_URL doit être une adresse de la forme https://mon-domaine.fr (sans chemin).')
}

export const config = {
  isProduction,
  siteUrl,
  port: Number(process.env.PORT ?? 3001),
  jwtSecret: jwtSecret || 'dev-only-secret-ne-pas-utiliser-en-production',
  sessionDuration: 60 * 60 * 8,
  db: {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'portfolio',
  },
  mail: {
    to: process.env.CONTACT_TO ?? '',
    from: process.env.CONTACT_FROM ?? '',
    smtp: {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      user: process.env.SMTP_USER ?? '',
      pass: (process.env.SMTP_PASS ?? '').replace(/\s+/g, ''),
    },
    resend: {
      apiUrl: process.env.RESEND_API_URL || 'https://api.resend.com/emails',
      apiKey: process.env.RESEND_API_KEY ?? '',
    },
  },
  paths: {
    uploads: path.join(serverRoot, 'uploads'),
    data: path.join(serverRoot, 'data'),
    clientDist: path.resolve(serverRoot, '..', 'client', 'dist'),
    clientSsr: path.resolve(serverRoot, '..', 'client', 'dist-ssr', 'entry-server.js'),
  },
}
