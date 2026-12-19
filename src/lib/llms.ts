// @path: src/lib/llms.ts
//
// Génère /llms.txt (sommaire) et /llms-full.txt (contenu complet) au format Markdown,
// selon la convention https://llmstxt.org : un résumé fiable du site que les assistants IA
// peuvent lire sans exécuter de JavaScript ni deviner la structure des pages.
import 'server-only'
import {
  getAboutPageContent,
  getContactPageContent,
  getGlobalsContent,
  getHomePageContent,
  getServices,
  getServicesPageContent,
} from '@/content/loader'
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/i18n/locales'
import { priceUnitLabel } from './seo'
import { SITE_NAME, SITE_URL, pageUrl } from './site'
import type { ServiceContent } from '@/content/schemas/services'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()

function plansMd(s: ServiceContent, locale: Locale) {
  return s.plans
    .map((p) => {
      const price = p.price
        ? ` : ${p.price}${p.priceAmount != null ? ` (${p.priceAmount} EUR, ${priceUnitLabel(p.priceUnit, locale)})` : ''}`
        : ''
      const lines = [
        p.tagline,
        ...p.features,
        ...p.extras.map((e) => `+ ${e}`),
        p.note,
        p.tip,
      ].filter(Boolean)
      const feats = lines.map((f) => `  - ${f}`).join('\n')
      return `- **${p.title}**${price}${feats ? `\n${feats}` : ''}`
    })
    .join('\n')
}

export async function buildLlmsTxt() {
  const L = DEFAULT_LOCALE
  const [g, home, services, contact] = await Promise.all([
    getGlobalsContent(L),
    getHomePageContent(L),
    getServices(L),
    getContactPageContent(L),
  ])

  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${g.identity.fullName}, alias « ${SITE_NAME} », ${g.identity.jobTitle.toLowerCase()} basé à ${g.identity.city}. Coaching running et préparation physique, en présentiel à Paris et à distance. Suivi running mensuel, préparations au Semi et au Marathon de Paris, formule Training. Site bilingue français / anglais.`,
    '',
    home.hero.about.text,
    '',
    '## Pages',
    '',
    `- [Accueil](${pageUrl(L)}) : présentation, prestations, témoignages`,
    `- [À propos](${pageUrl(L, '/about')}) : parcours, philosophie d'entraînement, lieux d'entraînement à Paris, partenaires`,
    `- [Prestations](${pageUrl(L, '/services')}) : vue d'ensemble des offres`,
    ...services.map(
      (s) =>
        `- [${s.title}](${pageUrl(L, `/services/${s.slug}`)}) : ${s.description}`,
    ),
    `- [Contact](${pageUrl(L, '/contact')}) : formulaire et e-mail`,
    '',
    '## Prestations et tarifs',
    '',
    ...services.flatMap((s) => [
      `### ${s.title}`,
      '',
      s.description,
      '',
      plansMd(s, L),
      '',
    ]),
    '## Contact',
    '',
    `- E-mail : ${contact.email || g.identity.email}`,
    `- Formulaire : ${pageUrl(L, '/contact')}#formulaire`,
    `- Formulaire pré-rempli : ${pageUrl(L, '/contact')}?prestation={slug}&formule={numéro de la formule, à partir de 1}#formulaire`,
    ...g.socials.map((s) => `- ${s.label} : ${s.href}`),
    ...(g.identity.linkedin ? [`- LinkedIn : ${g.identity.linkedin}`] : []),
    '',
    '## Optional',
    '',
    `- [Contenu complet du site](${SITE_URL}/llms-full.txt)`,
    ...LOCALES.filter((l) => l !== L).map(
      (l) => `- [English version](${pageUrl(l)})`,
    ),
    `- [Plan du site](${SITE_URL}/sitemap.xml)`,
    '',
  ]
  return lines.join('\n')
}

async function localeFullMd(L: Locale) {
  const [g, home, about, servicesIndex, services, contact] = await Promise.all([
    getGlobalsContent(L),
    getHomePageContent(L),
    getAboutPageContent(L),
    getServicesPageContent(L),
    getServices(L),
    getContactPageContent(L),
  ])
  const out: string[] = []
  out.push(
    `## ${cap(g.ui.homeLabel)} (${pageUrl(L)})`,
    '',
    `${home.hero.title} - ${home.hero.subtitle}`,
    '',
    home.hero.about.text,
    '',
  )
  out.push(
    `### ${cap(home.whyMe.title)}`,
    '',
    ...home.whyMe.items.map((i) => `- **${cap(i.title)}** : ${i.desc}`),
    '',
  )
  out.push(
    `### ${cap(home.testimonials.title)}`,
    '',
    ...home.testimonials.items.map((t) => `> ${t.text}\n> - ${t.author}\n`),
    '',
  )

  out.push(
    `## ${cap(about.hero.kicker)} (${pageUrl(L, '/about')})`,
    '',
    `### ${cap(about.hero.title)}`,
    '',
    ...about.hero.paragraphs.flatMap((p) => [p, '']),
  )
  out.push(`**${about.hero.credo.title}**`, '', about.hero.credo.text, '')
  out.push(
    `### ${cap(about.reasons.title)}`,
    '',
    ...about.reasons.items.map((i) => `- ${i}`),
    '',
  )
  out.push(
    `### ${cap(about.locations.wrapperTitle)}`,
    '',
    ...about.locations.places.flatMap((p) =>
      p.sections.map(
        (s) =>
          `- ${s.title} : ${s.subtitle.text}${p.siteUrl ? ` (${p.siteUrl})` : ''}`,
      ),
    ),
    '',
  )
  out.push(
    `### ${cap(about.partners.title)}`,
    '',
    about.partners.intro,
    '',
    ...about.partners.items.map((p) => `- ${p.description}`),
    '',
  )

  out.push(
    `## ${cap(servicesIndex.kicker)} (${pageUrl(L, '/services')})`,
    '',
    servicesIndex.intro,
    '',
  )
  for (const s of services) {
    out.push(
      `### ${s.title} (${pageUrl(L, `/services/${s.slug}`)})`,
      '',
      s.description,
      '',
      plansMd(s, L),
      '',
    )
  }

  out.push(
    `## ${cap(contact.kicker)} (${pageUrl(L, '/contact')})`,
    '',
    contact.intro.replace('{email}', contact.email),
    '',
    `- ${contact.form.title} : ${pageUrl(L, '/contact')}#formulaire`,
    '',
  )
  return out.join('\n')
}

export async function buildLlmsFullTxt() {
  const parts = await Promise.all(
    LOCALES.map(
      async (l) => `# ${SITE_NAME} [${l}]\n\n${await localeFullMd(l)}`,
    ),
  )
  return parts.join('\n\n---\n\n')
}
