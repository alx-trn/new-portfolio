import fs from 'node:fs'
import path from 'node:path'
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { config } from './config.js'
import { errorHandler, notFoundHandler } from './middleware/errors.js'
import { runDataFixes } from './migrations.js'
import { mailProvider } from './services/mailer.js'
import adminRouter from './routes/admin/index.js'
import authRouter from './routes/auth.js'
import healthRouter from './routes/health.js'
import portfolioRouter from './routes/portfolio.js'

const app = express()

app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        // Le CV (PDF) est affiché dans un <iframe> du site lui-même.
        'frame-ancestors': ["'self'"],
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      },
    },
    frameguard: { action: 'sameorigin' },
    crossOriginResourcePolicy: { policy: 'same-origin' },
  }),
)
app.use(express.json({ limit: '200kb' }))
app.use(cookieParser())

// Fichiers téléversés (images, CV) : jamais exécutés, uniquement servis.
app.use(
  '/uploads',
  express.static(config.paths.uploads, {
    maxAge: '7d',
    setHeaders: (response) => response.setHeader('X-Content-Type-Options', 'nosniff'),
  }),
)

app.use('/api', healthRouter)
app.use('/api', portfolioRouter)
app.use('/api', authRouter)
app.use('/api', adminRouter)
app.use('/api', notFoundHandler)

// En production, le serveur Node sert aussi l'application React compilée.
if (fs.existsSync(config.paths.clientDist)) {
  app.use(express.static(config.paths.clientDist, { index: false, maxAge: '1h' }))
  app.get(/^\/(?!api|uploads).*/, (request, response) => {
    response.sendFile(path.join(config.paths.clientDist, 'index.html'))
  })
}

app.use(errorHandler)

await runDataFixes()

app.listen(config.port, () => {
  console.log(`API Node.js disponible sur http://localhost:${config.port}`)
  const provider = mailProvider()
  if (provider === 'smtp') {
    console.log(`E-mails de contact : envoi SMTP (${config.mail.smtp.host}) vers ${config.mail.to}.`)
  } else if (provider === 'resend') {
    console.log(`E-mails de contact : envoi via Resend vers ${config.mail.to}.`)
  } else {
    console.log('E-mails de contact désactivés : renseignez CONTACT_TO et SMTP_USER/SMTP_PASS (ou RESEND_API_KEY) dans server/.env.')
  }
})
