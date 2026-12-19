// Envoie un e-mail de test avec la configuration Resend, pour valider
// la clé, l'expéditeur et le domaine avant la mise en ligne.
// Usage : yarn contact:test [destinataire]
// Lit .env.local puis .env s'ils existent.
import { existsSync, readFileSync } from 'node:fs'

for (const file of ['.env.local', '.env']) {
  if (!existsSync(file)) continue
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  }
}

const key = process.env.RESEND_API_KEY
const to = process.argv[2] || (process.env.CONTACT_TO_EMAIL || '').split(',')[0]
const fromAddress = process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev'
const from = fromAddress.includes('<')
  ? fromAddress
  : `${process.env.CONTACT_FROM_NAME || 'Jay Doesitall'} <${fromAddress}>`
const api = (process.env.RESEND_API_URL || 'https://api.resend.com').replace(
  /\/+$/,
  '',
)

if (!key) {
  console.error(
    'RESEND_API_KEY manquante (variable d’environnement ou .env.local).',
  )
  process.exit(1)
}
if (!to) {
  console.error('Destinataire manquant : yarn contact:test adresse@exemple.com')
  process.exit(1)
}

const res = await fetch(`${api}/emails`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    from,
    to: [to],
    subject: 'Test du formulaire de contact',
    text: `E-mail de test envoyé depuis ${from} vers ${to}. La configuration Resend fonctionne.`,
  }),
})
const body = await res.text()
if (!res.ok) {
  console.error(`Échec (${res.status}) : ${body}`)
  process.exit(1)
}
console.log(`Envoyé à ${to} depuis ${from} : ${body}`)
