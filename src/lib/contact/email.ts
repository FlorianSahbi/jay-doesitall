// @path: src/lib/contact/email.ts
// Envoi des e-mails du formulaire de contact via l'API Resend.
import { contactFrom, serverEnv } from '@/lib/env'
import type { ContactRequest } from './schema'
import { subjectFor, summarize } from './format'

const YELLOW = '#ffc300'

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  )

/** Gabarit HTML minimal, lisible dans toutes les messageries. */
function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;color:#000">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:${YELLOW};padding:20px 28px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase">Jay Doesitall</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 20px;font-size:20px;line-height:1.3">${esc(title)}</h1>
${body}
</td></tr></table></body></html>`
}

type Row = [string, string]

function rowsHtml(rows: Row[]) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:15px">${rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px 8px 0;color:#666;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:8px 0">${esc(v)}</td></tr>`,
    )
    .join('')}</table>`
}

function messageHtml(message: string) {
  if (!message) return ''
  return `<div style="margin-top:20px;padding:16px;border-left:3px solid ${YELLOW};background:#fafafa;font-size:15px;line-height:1.5;white-space:pre-wrap">${esc(message)}</div>`
}

/** E-mail reçu par Jay. */
export function notificationEmail(r: ContactRequest) {
  const fr = r.locale === 'fr'
  const rows: Row[] = [
    [fr ? 'Prestation' : 'Service', r.service],
    [fr ? 'Formule' : 'Plan', r.plan],
    [fr ? 'Objectif' : 'Goal', r.goal],
    [fr ? 'Nom' : 'Name', `${r.firstName} ${r.lastName}`],
    ['E-mail', r.email],
    [fr ? 'Téléphone' : 'Phone', r.phone],
    [fr ? 'Langue' : 'Language', r.locale.toUpperCase()],
  ]
  const tel = r.phone.replace(/[^\d+]/g, '')
  const actions = `<p style="margin:24px 0 0;font-size:14px">Répondre : <a href="mailto:${esc(r.email)}" style="color:#000">${esc(r.email)}</a>${
    tel
      ? ` · <a href="tel:${esc(tel)}" style="color:#000">${esc(r.phone)}</a> · <a href="https://wa.me/${esc(tel.replace(/^\+/, '').replace(/^0/, '33'))}" style="color:#000">WhatsApp</a>`
      : ''
  }</p>`
  return {
    subject: `${serverEnv().CONTACT_SUBJECT_PREFIX} ${subjectFor(r)}`.trim(),
    text: summarize(r),
    html: layout(
      `Nouvelle demande de ${r.firstName} ${r.lastName}`,
      rowsHtml(rows) + messageHtml(r.message) + actions,
    ),
  }
}

/** Accusé de réception envoyé à l'internaute. */
export function autoReplyEmail(
  r: ContactRequest,
  content: { subject: string; text: string },
) {
  const fr = r.locale === 'fr'
  const recap = rowsHtml([
    [fr ? 'Prestation' : 'Service', r.service],
    [fr ? 'Formule' : 'Plan', r.plan],
  ])
  const text = content.text.replace('{firstName}', r.firstName)
  return {
    subject: content.subject,
    text: [text, '', summarize(r)].join('\n'),
    html: layout(
      content.subject,
      `<p style="margin:0 0 20px;font-size:15px;line-height:1.5;white-space:pre-wrap">${esc(text)}</p>${recap}${messageHtml(r.message)}`,
    ),
  }
}

type Mail = {
  to: string[]
  subject: string
  text: string
  html: string
  replyTo?: string
  cc?: string[]
  bcc?: string[]
  idempotencyKey?: string
}

/** Envoie un e-mail. Renvoie false si Resend refuse ou ne répond pas. */
export async function sendMail(m: Mail): Promise<boolean> {
  const env = serverEnv()
  if (!env.RESEND_API_KEY) return false
  try {
    const res = await fetch(
      `${env.RESEND_API_URL.replace(/\/+$/, '')}/emails`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
          ...(m.idempotencyKey && { 'Idempotency-Key': m.idempotencyKey }),
        },
        body: JSON.stringify({
          from: contactFrom(env),
          to: m.to,
          cc: m.cc?.length ? m.cc : undefined,
          bcc: m.bcc?.length ? m.bcc : undefined,
          reply_to: m.replyTo,
          subject: m.subject,
          text: m.text,
          html: m.html,
        }),
        cache: 'no-store',
        signal: AbortSignal.timeout(10_000),
      },
    )
    if (!res.ok) {
      console.error('Resend : envoi refusé', res.status, await res.text())
      return false
    }
    return true
  } catch (e) {
    console.error('Resend : envoi impossible', e)
    return false
  }
}
