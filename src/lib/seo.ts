// @path: src/lib/seo.ts
//
// Métadonnées et données structurées (schema.org) générées à partir du contenu :
// une seule source de vérité pour les prix, les titres et les URL.
import type { Metadata } from 'next'
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/i18n/locales'
import type { GlobalsContent } from '@/content/schemas/globals'
import type { Seo } from '@/content/schemas/common'
import type { PriceUnit, ServiceContent } from '@/content/schemas/services'
import {
  HTML_LANG,
  OG_LOCALE,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  pageUrl,
} from './site'

type BuildMetadataInput = {
  locale: Locale
  /** Chemin sans préfixe de langue : '' pour l'accueil, '/about', '/services/running'… */
  path: string
  seo: Seo
  fallbackTitle: string
  fallbackDescription?: string
  image?: string
}

export function buildMetadata({
  locale,
  path,
  seo,
  fallbackTitle,
  fallbackDescription = '',
  image,
}: BuildMetadataInput): Metadata {
  const title = seo.title || fallbackTitle
  const description = seo.description || fallbackDescription
  const url = pageUrl(locale, path)
  const languages = Object.fromEntries(
    LOCALES.map((l) => [HTML_LANG[l], pageUrl(l, path)]),
  )
  const images = image ? [{ url: absoluteUrl(image), alt: title }] : undefined

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { ...languages, 'x-default': pageUrl(DEFAULT_LOCALE, path) },
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title,
      description,
      url,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map(
        (l) => OG_LOCALE[l],
      ),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images?.map((i) => i.url),
    },
  }
}

/* ------------------------------------------------------------------ */
/* JSON-LD                                                             */
/* ------------------------------------------------------------------ */

const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`

export function personLd(g: GlobalsContent, locale: Locale) {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: g.identity.fullName,
    alternateName: SITE_NAME,
    jobTitle: g.identity.jobTitle,
    ...(g.identity.description && { description: g.identity.description }),
    url: pageUrl(locale),
    ...(g.identity.image && { image: absoluteUrl(g.identity.image) }),
    ...(g.identity.email && { email: `mailto:${g.identity.email}` }),
    ...(g.identity.city && {
      address: {
        '@type': 'PostalAddress',
        addressLocality: g.identity.city,
        addressCountry: 'FR',
      },
      workLocation: { '@type': 'Place', name: g.identity.city },
    }),
    knowsAbout: [
      'Running',
      'Marathon',
      'Semi-marathon',
      'Trail',
      'Hyrox',
      'Renforcement musculaire',
      'Préparation physique',
    ],
    sameAs: [...g.socials.map((s) => s.href), g.identity.linkedin].filter(
      Boolean,
    ),
  }
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: LOCALES.map((l) => HTML_LANG[l]),
    publisher: { '@id': PERSON_ID },
  }
}

type WebPageType = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage'

export function webPageLd({
  type = 'WebPage',
  locale,
  path,
  name,
  description,
  image,
  mainEntityId,
}: {
  type?: WebPageType
  locale: Locale
  path: string
  name: string
  description?: string
  image?: string
  mainEntityId?: string
}) {
  const url = pageUrl(locale, path)
  return {
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name,
    ...(description && { description }),
    inLanguage: HTML_LANG[locale],
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
    ...(image && {
      primaryImageOfPage: { '@type': 'ImageObject', url: absoluteUrl(image) },
    }),
    ...(mainEntityId && { mainEntity: { '@id': mainEntityId } }),
    breadcrumb: { '@id': `${url}#breadcrumbs` },
  }
}

export function breadcrumbLd(
  locale: Locale,
  path: string,
  items: { name: string; path: string }[],
) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl(locale, path)}#breadcrumbs`,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: pageUrl(locale, it.path),
    })),
  }
}

const UNIT: Record<PriceUnit, { code?: string; fr: string; en: string }> = {
  once: { fr: 'paiement unique', en: 'one-time payment' },
  month: { code: 'MON', fr: 'par mois', en: 'per month' },
  hour: { code: 'HUR', fr: 'par heure', en: 'per hour' },
  session: { fr: 'par séance', en: 'per session' },
}

export const priceUnitLabel = (unit: PriceUnit, locale: Locale) =>
  UNIT[unit][locale]

export const serviceId = (slug: string) => `${SITE_URL}/#service-${slug}`

export function serviceLd(s: ServiceContent, locale: Locale) {
  const url = pageUrl(locale, `/services/${s.slug}`)
  return {
    '@type': 'Service',
    '@id': serviceId(s.slug),
    name: s.title,
    serviceType: s.title,
    description: s.description,
    url,
    image: absoluteUrl(s.card.cover),
    provider: { '@id': PERSON_ID },
    areaServed: [
      { '@type': 'City', name: 'Paris' },
      { '@type': 'Country', name: 'France' },
    ],
    availableChannel: { '@type': 'ServiceChannel', serviceUrl: url },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: s.title,
      itemListElement: s.plans.map((p) => ({
        '@type': 'Offer',
        name: p.title,
        description: [...p.features, ...p.extras].join(' · '),
        url,
        availability: 'https://schema.org/InStock',
        ...(p.availableUntil && { validThrough: p.availableUntil }),
        ...(p.priceAmount != null && {
          price: p.priceAmount,
          priceCurrency: 'EUR',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: p.priceAmount,
            priceCurrency: 'EUR',
            ...(UNIT[p.priceUnit].code && { unitCode: UNIT[p.priceUnit].code }),
            unitText: UNIT[p.priceUnit][locale],
          },
        }),
      })),
    },
  }
}

/** Regroupe plusieurs nœuds dans un seul graphe JSON-LD. */
export const ldGraph = (...nodes: object[]) => ({
  '@context': 'https://schema.org',
  '@graph': nodes,
})

/** FAQPage (schema.org) à partir des questions de la page ; vide si la FAQ est masquée. */
export function faqLd(
  faq: { title: string; items: { question: string; answer: string }[] },
  locale: Locale,
  path: string,
) {
  if (!faq.title || !faq.items.length) return []
  return [
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl(locale, path)}#faq`,
      inLanguage: locale,
      mainEntity: faq.items.map((i) => ({
        '@type': 'Question',
        name: i.question,
        acceptedAnswer: { '@type': 'Answer', text: i.answer },
      })),
    },
  ]
}
