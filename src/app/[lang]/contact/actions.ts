// @path: src/app/[lang]/contact/actions.ts
'use server'

import { getGlobalsContent } from '@/content/loader'
import { subjectFor, summarize } from '@/lib/contact/format'
import { ContactRequestSchema, type ContactResult } from '@/lib/contact/schema'

/**
 * Envoie la demande de contact par e-mail via Resend.
 * Sans RESEND_API_KEY, renvoie « fallback » : le navigateur ouvre alors la
 * messagerie de l'internaute avec la demande déjà rédigée.
 */
export async function sendContactRequest(
  input: unknown,
): Promise<ContactResult> {
  const parsed = ContactRequestSchema.safeParse(input)
  if (!parsed.success) {
    return {
      status: 'invalid',
      fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))],
    }
  }
  const r = parsed.data
  // Robot probable : on ne dit rien et on ne fait rien.
  if (r.website || r.elapsed < 2000) return { status: 'sent' }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return { status: 'fallback' }

  const g = await getGlobalsContent(r.locale)
  const to = process.env.CONTACT_TO_EMAIL || g.identity.email
  const from =
    process.env.CONTACT_FROM_EMAIL || 'Jay Doesitall <onboarding@resend.dev>'

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: r.email,
        subject: subjectFor(r),
        text: summarize(r),
      }),
      cache: 'no-store',
    })
    if (!res.ok) {
      console.error('Contact: envoi refusé', res.status, await res.text())
      return { status: 'error' }
    }
    return { status: 'sent' }
  } catch (e) {
    console.error('Contact: envoi impossible', e)
    return { status: 'error' }
  }
}
