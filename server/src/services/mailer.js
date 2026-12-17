import { config } from '../config.js'

// Envoi des e-mails via l'API HTTP de Resend (https://resend.com/docs/api-reference/emails/send-email).
// Sans clé API configurée, l'envoi est ignoré : le message reste enregistré en base.

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

// Empêche l'injection de retours à la ligne dans l'objet du mail.
const oneLine = (value) => String(value ?? '').replace(/[\r\n]+/g, ' ').trim()

export function isMailerConfigured() {
  return Boolean(config.mail.apiKey && config.mail.to)
}

export function buildContactEmail({ name, email, subject, message }) {
  const title = oneLine(subject) || 'Nouveau message'
  const paragraphs = escapeHtml(message).replace(/\r?\n/g, '<br>')

  return {
    from: config.mail.from,
    to: [config.mail.to],
    reply_to: email,
    subject: `[Portfolio] ${title} — ${oneLine(name)}`.slice(0, 200),
    text: `Nouveau message depuis le formulaire de contact du portfolio.

Nom : ${name}
E-mail : ${email}
Sujet : ${subject || '—'}

${message}

—
Répondez directement à cet e-mail pour écrire à ${name}.`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#121211;max-width:600px">
  <p style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6d6a63;margin:0 0 16px">Nouveau message — portfolio</p>
  <table style="border-collapse:collapse;margin-bottom:20px">
    <tr><td style="padding:4px 16px 4px 0;color:#6d6a63">Nom</td><td style="padding:4px 0"><strong>${escapeHtml(name)}</strong></td></tr>
    <tr><td style="padding:4px 16px 4px 0;color:#6d6a63">E-mail</td><td style="padding:4px 0"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
    <tr><td style="padding:4px 16px 4px 0;color:#6d6a63">Sujet</td><td style="padding:4px 0">${escapeHtml(subject) || '—'}</td></tr>
  </table>
  <div style="padding:16px 20px;background:#f1efe9;border-left:3px solid #ff4f1f">${paragraphs}</div>
  <p style="font-size:13px;color:#6d6a63;margin-top:20px">Répondez directement à cet e-mail pour écrire à ${escapeHtml(name)}.</p>
</div>`,
  }
}

/** Envoie le message de contact par e-mail. Ne lève jamais d'erreur : renvoie true/false. */
export async function sendContactEmail(contact) {
  if (!isMailerConfigured()) return false

  try {
    const response = await fetch(config.mail.apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.mail.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(buildContactEmail(contact)),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      console.error(`Envoi de l'e-mail de contact refusé (HTTP ${response.status}) : ${detail.slice(0, 300)}`)
      return false
    }
    return true
  } catch (error) {
    console.error(`Envoi de l'e-mail de contact impossible : ${error.message}`)
    return false
  }
}
