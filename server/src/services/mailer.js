import nodemailer from 'nodemailer'
import { config } from '../config.js'

// Envoi des messages de contact par e-mail. Deux possibilités (voir server/.env.example) :
//  - SMTP (par exemple Gmail avec un mot de passe d'application) : SMTP_USER + SMTP_PASS ;
//  - API Resend : RESEND_API_KEY.
// Sans configuration, l'envoi est ignoré : le message reste enregistré en base.

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

// Empêche l'injection de retours à la ligne dans l'objet du mail.
const oneLine = (value) => String(value ?? '').replace(/[\r\n]+/g, ' ').trim()

/** Moyen d'envoi configuré : 'smtp', 'resend' ou null. */
export function mailProvider() {
  if (!config.mail.to) return null
  if (config.mail.smtp.user && config.mail.smtp.pass) return 'smtp'
  if (config.mail.resend.apiKey) return 'resend'
  return null
}

export function isMailerConfigured() {
  return mailProvider() !== null
}

function sender() {
  if (config.mail.from) return config.mail.from
  // Gmail impose d'envoyer depuis l'adresse du compte connecté
  if (mailProvider() === 'smtp') return `Portfolio <${config.mail.smtp.user}>`
  return 'Portfolio <onboarding@resend.dev>'
}

let transporter = null
function smtpTransport() {
  if (!transporter) {
    const { host, port, user, pass } = config.mail.smtp
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 10_000,
    })
  }
  return transporter
}

export function buildContactEmail({ name, email, message }) {
  const paragraphs = escapeHtml(message).replace(/\r?\n/g, '<br>')

  return {
    from: sender(),
    to: [config.mail.to],
    reply_to: email,
    subject: `[Portfolio] Nouveau message — ${oneLine(name)}`.slice(0, 200),
    text: `Nouveau message depuis le formulaire de contact du portfolio.

Nom : ${name}
E-mail : ${email}

${message}

—
Répondez directement à cet e-mail pour écrire à ${name}.`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#3a3148;max-width:600px">
  <p style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6d6a63;margin:0 0 16px">Nouveau message — portfolio</p>
  <table style="border-collapse:collapse;margin-bottom:20px">
    <tr><td style="padding:4px 16px 4px 0;color:#6d6a63">Nom</td><td style="padding:4px 0"><strong>${escapeHtml(name)}</strong></td></tr>
    <tr><td style="padding:4px 16px 4px 0;color:#6d6a63">E-mail</td><td style="padding:4px 0"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
  </table>
  <div style="padding:16px 20px;background:#f3eff8;border-left:3px solid #7d5ab5">${paragraphs}</div>
  <p style="font-size:13px;color:#6d6a63;margin-top:20px">Répondez directement à cet e-mail pour écrire à ${escapeHtml(name)}.</p>
</div>`,
  }
}

/**
 * Envoie un e-mail avec le moyen configuré.
 * Ne lève jamais d'erreur : renvoie { ok: true } ou { ok: false, error }.
 */
export async function sendMail(message) {
  const provider = mailProvider()
  if (!provider) return { ok: false, error: 'Envoi d’e-mails non configuré (voir server/.env).' }

  try {
    if (provider === 'smtp') {
      await smtpTransport().sendMail({
        from: message.from,
        to: message.to,
        replyTo: message.reply_to,
        subject: message.subject,
        text: message.text,
        html: message.html,
      })
      return { ok: true }
    }

    const response = await fetch(config.mail.resend.apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.mail.resend.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      return { ok: false, error: `Resend a refusé l’envoi (HTTP ${response.status}) : ${detail.slice(0, 300)}` }
    }
    return { ok: true }
  } catch (error) {
    return { ok: false, error: error.message }
  }
}

/** Envoie le message de contact par e-mail. Renvoie true/false, sans lever d'erreur. */
export async function sendContactEmail(contact) {
  if (!isMailerConfigured()) return false
  const result = await sendMail(buildContactEmail(contact))
  if (!result.ok) console.error(`Envoi de l'e-mail de contact impossible : ${result.error}`)
  return result.ok
}

/** E-mail de test envoyé depuis l'administration. */
export function buildTestEmail() {
  return {
    from: sender(),
    to: [config.mail.to],
    subject: '[Portfolio] E-mail de test',
    text: 'Bonne nouvelle : l’envoi des messages de contact fonctionne. Les messages du formulaire arriveront à cette adresse.',
    html: '<p style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#3a3148">Bonne nouvelle : l’envoi des messages de contact fonctionne. Les messages du formulaire arriveront à cette adresse.</p>',
  }
}
