// @path: src/lib/markdown.ts
//
// Version Markdown des pages du site, servie aux agents qui demandent `Accept: text/markdown`
// (voir src/middleware.ts et src/app/api/markdown). Les mêmes blocs composent /llms-full.txt.
import 'server-only'
import {
  getAboutPageContent,
  getContactPageContent,
  getGlobalsContent,
  getHomePageContent,
  getPrivacyPageContent,
  getLegalPageContent,
  getServiceContent,
  getServices,
  getServicesPageContent,
  visibleService,
} from '@/content/loader'
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_SET,
  type Locale,
} from '@/i18n/locales'
import { serverEnv } from './env'
import { priceUnitLabel } from './seo'
import { SITE_NAME, SITE_URL, pageUrl } from './site'
import type { ServiceContent } from '@/content/schemas/services'

export const MARKDOWN_CONTENT_TYPE = 'text/markdown; charset=utf-8'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()

export function plansMd(s: ServiceContent, locale: Locale) {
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

/* ------------------------------------------------------------------ */
/* Blocs par page (titres de niveau 2)                                 */
/* ------------------------------------------------------------------ */

export async function homeSection(L: Locale) {
  const [g, home] = await Promise.all([
    getGlobalsContent(L),
    getHomePageContent(L),
  ])
  return [
    `## ${cap(g.ui.homeLabel)} (${pageUrl(L)})`,
    '',
    `${home.hero.title} - ${home.hero.subtitle}`,
    '',
    home.hero.about.text,
    '',
    `### ${cap(home.whyMe.title)}`,
    '',
    ...home.whyMe.items.map((i) => `- **${cap(i.title)}** : ${i.desc}`),
    '',
    `### ${cap(home.testimonials.title)}`,
    '',
    ...home.testimonials.items.map((t) => `> ${t.text}\n> - ${t.author}\n`),
    '',
  ].join('\n')
}

export async function aboutSection(L: Locale) {
  const about = await getAboutPageContent(L)
  return [
    `## ${cap(about.hero.kicker)} (${pageUrl(L, '/about')})`,
    '',
    `### ${cap(about.hero.title)}`,
    '',
    ...about.hero.paragraphs.flatMap((p) => [p, '']),
    `**${about.hero.credo.title}**`,
    '',
    about.hero.credo.text,
    '',
    `### ${cap(about.reasons.title)}`,
    '',
    ...about.reasons.items.map((i) => `- ${i}`),
    '',
    `### ${cap(about.locations.wrapperTitle)}`,
    '',
    ...about.locations.places.flatMap((p) =>
      p.sections.map(
        (s) =>
          `- ${s.title} : ${s.subtitle.text}${p.siteUrl ? ` (${p.siteUrl})` : ''}`,
      ),
    ),
    '',
    `### ${cap(about.partners.title)}`,
    '',
    about.partners.intro,
    '',
    ...about.partners.items.map((p) => `- ${p.description}`),
    '',
  ].join('\n')
}

export function serviceSection(s: ServiceContent, L: Locale, level = 3) {
  const h = '#'.repeat(level)
  return [
    `${h} ${s.title} (${pageUrl(L, `/services/${s.slug}`)})`,
    '',
    s.description,
    '',
    plansMd(s, L),
    '',
  ].join('\n')
}

export async function servicesSection(L: Locale) {
  const [index, services] = await Promise.all([
    getServicesPageContent(L),
    getServices(L),
  ])
  return [
    `## ${cap(index.kicker)} (${pageUrl(L, '/services')})`,
    '',
    index.intro,
    '',
    ...services.map((s) => serviceSection(s, L)),
    ...(index.faq.title && index.faq.items.length
      ? [
          `### ${index.faq.title}`,
          '',
          ...index.faq.items.flatMap((i) => [
            `**${i.question}**`,
            '',
            i.answer,
            '',
          ]),
        ]
      : []),
  ].join('\n')
}

export async function contactSection(L: Locale) {
  const contact = await getContactPageContent(L)
  const url = pageUrl(L, '/contact')
  return [
    `## ${cap(contact.kicker)} (${url})`,
    '',
    contact.intro.replace('{email}', contact.email),
    '',
    serverEnv().RESEND_API_KEY
      ? `- ${contact.form.title} : ${url}#formulaire`
      : `- ${contact.cta.label.charAt(0)}${contact.cta.label.slice(1).toLowerCase()} : ${contact.cta.href}`,
    ...(contact.email ? [`- E-mail : ${contact.email}`] : []),
    '',
  ].join('\n')
}

async function textPageSection(
  d: Awaited<ReturnType<typeof getPrivacyPageContent>>,
  L: Locale,
  path: string,
) {
  return [
    `## ${cap(d.kicker)} (${pageUrl(L, path)})`,
    '',
    d.intro,
    '',
    ...d.sections.flatMap((s) => [
      `### ${s.title}`,
      '',
      ...s.paragraphs.flatMap((p) => [p, '']),
    ]),
    ...(d.updatedAt ? [`${d.updatedLabel} : ${d.updatedAt}`, ''] : []),
  ].join('\n')
}

export async function privacySection(L: Locale) {
  return textPageSection(await getPrivacyPageContent(L), L, '/privacy')
}

export async function legalSection(L: Locale) {
  return textPageSection(await getLegalPageContent(L), L, '/legal')
}

/* ------------------------------------------------------------------ */
/* Documents servis par URL                                            */
/* ------------------------------------------------------------------ */

const UI = {
  fr: {
    other: 'English version',
    nav: 'Navigation',
    home: 'Accueil',
    services: 'Prestations',
    about: 'À propos',
    contact: 'Contact',
    privacy: 'Confidentialité',
    legal: 'Mentions légales',
    index: 'Résumé pour les agents (llms.txt)',
    sitemap: 'Plan du site',
    notFoundTitle: 'Page introuvable (404)',
    notFound: (p: string) =>
      `La page \`${p}\` n'existe pas sur le site ${SITE_NAME}. Elle a peut-être été déplacée ou retirée. Les pages disponibles sont listées ci-dessous, dans llms.txt et dans le plan du site.`,
  },
  en: {
    other: 'Version française',
    nav: 'Navigation',
    home: 'Home',
    services: 'Services',
    about: 'About',
    contact: 'Contact',
    privacy: 'Privacy',
    legal: 'Legal notice',
    index: 'Summary for agents (llms.txt)',
    sitemap: 'Sitemap',
    notFoundTitle: 'Page not found (404)',
    notFound: (p: string) =>
      `The page \`${p}\` does not exist on the ${SITE_NAME} website. It may have been moved or removed. Available pages are listed below, in llms.txt and in the sitemap.`,
  },
} as const

function navMd(L: Locale) {
  const t = UI[L]
  const other = LOCALES.find((l) => l !== L) ?? DEFAULT_LOCALE
  return [
    `## ${t.nav}`,
    '',
    `- [${t.home}](${pageUrl(L)})`,
    `- [${t.services}](${pageUrl(L, '/services')})`,
    `- [${t.about}](${pageUrl(L, '/about')})`,
    `- [${t.contact}](${pageUrl(L, '/contact')})`,
    `- [${t.privacy}](${pageUrl(L, '/privacy')})`,
    `- [${t.legal}](${pageUrl(L, '/legal')})`,
    `- [${t.other}](${pageUrl(other)})`,
    `- [${t.index}](${SITE_URL}/llms.txt)`,
    `- [${t.sitemap}](${SITE_URL}/sitemap.xml)`,
    '',
  ].join('\n')
}

const doc = (title: string, L: Locale, body: string) =>
  [`# ${title} | ${SITE_NAME}`, '', body.trim(), '', navMd(L)].join('\n')

export type MarkdownResult =
  | { status: 200 | 404; body: string }
  | { status: 308; location: string }

/** Découpe un chemin en langue + segments ; sans préfixe de langue, la langue par défaut. */
export function splitPath(pathname: string): {
  locale: Locale
  rest: string[]
  prefixed: boolean
} {
  const decode = (x: string) => {
    try {
      return decodeURIComponent(x)
    } catch {
      return x
    }
  }
  const parts = pathname.split('/').filter(Boolean).map(decode)
  if (parts[0] && LOCALE_SET.has(parts[0])) {
    return { locale: parts[0] as Locale, rest: parts.slice(1), prefixed: true }
  }
  return { locale: DEFAULT_LOCALE, rest: parts, prefixed: false }
}

export async function notFoundMarkdown(pathname: string, L: Locale) {
  const t = UI[L]
  const shown = pathname.replace(/[`\r\n]/g, '').slice(0, 200)
  return doc(t.notFoundTitle, L, t.notFound(shown))
}

/** Markdown de la page demandée, ou 404 / redirection comme la version HTML. */
export async function resolveMarkdown(
  pathname: string,
): Promise<MarkdownResult> {
  const { locale: L, rest } = splitPath(pathname)
  const [page, slug, ...extra] = rest
  const g = await getGlobalsContent(L)
  const ok = async (title: string, body: Promise<string> | string) => ({
    status: 200 as const,
    body: doc(title, L, await body),
  })

  if (extra.length === 0) {
    if (!page) return ok(g.identity.fullName, homeSection(L))
    if (!slug) {
      if (page === 'about') return ok(UI[L].about, aboutSection(L))
      if (page === 'services') return ok(UI[L].services, servicesSection(L))
      if (page === 'contact') return ok(UI[L].contact, contactSection(L))
      if (page === 'privacy') return ok(UI[L].privacy, privacySection(L))
      if (page === 'legal') return ok(UI[L].legal, legalSection(L))
    } else if (page === 'services') {
      const content = await getServiceContent(slug, L)
      if (content) {
        const s = visibleService(content)
        // Même règle que la page HTML : une prestation retirée redirige vers Prestations.
        if (!s) return { status: 308, location: pageUrl(L, '/services') }
        return ok(s.title, serviceSection(s, L, 2))
      }
    }
  }
  return { status: 404, body: await notFoundMarkdown(pathname, L) }
}
