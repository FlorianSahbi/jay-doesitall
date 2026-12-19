// @path: src/app/[lang]/contact/actions.ts
'use server'

import { headers } from 'next/headers'
import { getContactPageContent, getGlobalsContent } from '@/content/loader'
import {
  autoReplyEmail,
  notificationEmail,
  sendMail,
} from '@/lib/contact/email'
import { ContactRequestSchema, type ContactResult } from '@/lib/contact/schema'
import { serverEnv } from '@/lib/env'

/** Limite d'envoi par adresse IP (mémoire de l'instance, au mieux). */
const hits = new Map<string, number[]>()

function rateLimited(ip: string, perHour: number) {
  if (!perHour) return false
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000)
  if (recent.length >= perHour) {
    hits.set(ip, recent)
    return true
  }
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return false
}

/**
 * Traite une demande de contact :
 * - e-mail à Jay (CONTACT_TO_EMAIL, sinon l'e-mail des réglages communs) ;
 * - accusé de réception à l'internaute si CONTACT_AUTOREPLY est actif.
 * Sans RESEND_API_KEY, renvoie « fallback » : le navigateur ouvre la messagerie
 * de l'internaute avec la demande déjà rédigée (désactivable avec
 * CONTACT_FALLBACK_MAILTO=false).
 */
export async function sendContactRequest(
  input: unknown,
): Promise<ContactResult> {
  const env = serverEnv()
  const parsed = ContactRequestSchema.safeParse(input)
  if (!parsed.success) {
    return {
      status: 'invalid',
      fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))],
    }
  }
  const r = parsed.data

  // Robot probable : réponse normale, rien n'est envoyé.
  if (r.website || r.elapsed < env.CONTACT_MIN_FILL_MS)
    return { status: 'sent' }

  const h = await headers()
  const ip =
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    'unknown'
  if (rateLimited(ip, env.CONTACT_RATE_LIMIT_PER_HOUR)) {
    return { status: 'error' }
  }

  if (!env.RESEND_API_KEY) {
    return env.CONTACT_FALLBACK_MAILTO
      ? { status: 'fallback' }
      : { status: 'error' }
  }

  const [g, contact] = await Promise.all([
    getGlobalsContent(r.locale),
    getContactPageContent(r.locale),
  ])
  const to = env.CONTACT_TO_EMAIL.length
    ? env.CONTACT_TO_EMAIL
    : [contact.email || g.identity.email]

  const key = `${r.email}-${Math.floor(Date.now() / 60_000)}`
  const sent = await sendMail({
    ...notificationEmail(r),
    to,
    cc: env.CONTACT_CC_EMAIL,
    bcc: env.CONTACT_BCC_EMAIL,
    replyTo: r.email,
    idempotencyKey: `notify-${key}`,
  })
  if (!sent) return { status: 'error' }

  if (env.CONTACT_AUTOREPLY) {
    // L'accusé de réception ne bloque pas la réponse en cas d'échec.
    await sendMail({
      ...autoReplyEmail(r, {
        subject: contact.form.autoReplySubject,
        text: contact.form.autoReplyText,
      }),
      to: [r.email],
      replyTo: to[0],
      idempotencyKey: `reply-${key}`,
    })
  }
  return { status: 'sent' }
}
