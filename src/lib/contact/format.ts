// @path: src/lib/contact/format.ts
// Sans zod : importé côté client pour le lien mailto de secours.

type Req = {
  locale: 'fr' | 'en'
  service: string
  plan: string
  goal: string
  firstName: string
  lastName: string
  email: string
  phone: string
  message: string
}

/** Résumé texte de la demande (e-mail envoyé et lien mailto de secours). */
export function summarize(r: Req) {
  const fr = r.locale === 'fr'
  const rows: [string, string][] = [
    [fr ? 'Prestation' : 'Service', r.service],
    [fr ? 'Formule' : 'Plan', r.plan],
    [fr ? 'Objectif' : 'Goal', r.goal],
    [fr ? 'Nom' : 'Name', `${r.firstName} ${r.lastName}`.trim()],
    ['E-mail', r.email],
    [fr ? 'Téléphone' : 'Phone', r.phone],
  ]
  const lines = rows.filter(([, v]) => v).map(([k, v]) => `${k} : ${v}`)
  if (r.message) lines.push('', r.message)
  return lines.join('\n')
}

export function subjectFor(r: Pick<Req, 'firstName' | 'lastName' | 'service'>) {
  return `Demande de contact - ${r.firstName} ${r.lastName}${r.service ? ` - ${r.service}` : ''}`
}
