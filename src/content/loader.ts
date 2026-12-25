// @path: src/content/loader.ts
//
// Lecture du contenu éditorial (JSON versionnés dans src/content, édités via /keystatic).
// Toutes les pages sont générées au build : ce module ne tourne que côté serveur.
import 'server-only'
import fs from 'node:fs/promises'
import path from 'node:path'
import { cache } from 'react'
import type { z } from 'zod'
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/i18n/locales'
import { resolveYearsDeep } from '@/lib/years'
import { GlobalsContentSchema } from './schemas/globals'
import { HomePageContentSchema } from './schemas/home'
import { AboutPageContentSchema } from './schemas/about'
import { ContactPageContentSchema } from './schemas/contact'
import { PrivacyPageContentSchema } from './schemas/privacy'
import {
  ServiceContentSchema,
  ServicesIndexContentSchema,
  type ServiceCardData,
  type ServiceContent,
} from './schemas/services'

const CONTENT_DIR = path.join(process.cwd(), 'src', 'content')
export const SERVICES_DIR = 'prestations'

async function readJson(file: string): Promise<unknown | null> {
  try {
    // Les jetons {{n@année}} (durées qui augmentent chaque 1er janvier) sont résolus à la lecture.
    return resolveYearsDeep(
      JSON.parse(await fs.readFile(path.join(CONTENT_DIR, file), 'utf8')),
    )
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw e
  }
}

/** Lit `<locale>/<rel>` et retombe sur la langue par défaut si le fichier manque. */
async function readLocalized(locale: Locale, rel: string) {
  const data = await readJson(`${locale}/${rel}`)
  if (data !== null || locale === DEFAULT_LOCALE) return data
  return readJson(`${DEFAULT_LOCALE}/${rel}`)
}

function parse<S extends z.ZodTypeAny>(
  schema: S,
  data: unknown,
  where: string,
): z.output<S> {
  const res = schema.safeParse(data ?? {})
  if (!res.success) {
    throw new Error(`[content] ${where} invalide :\n${res.error.message}`)
  }
  return res.data
}

const page =
  <S extends z.ZodTypeAny>(id: string, schema: S) =>
  async (locale: Locale = DEFAULT_LOCALE): Promise<z.output<S>> =>
    parse(
      schema,
      await readLocalized(locale, `${id}/data.json`),
      `${locale}/${id}`,
    )

export const getGlobalsContent = cache(page('globals', GlobalsContentSchema))
export const getHomePageContent = cache(page('home', HomePageContentSchema))
export const getAboutPageContent = cache(page('about', AboutPageContentSchema))
export const getContactPageContent = cache(
  page('contact', ContactPageContentSchema),
)
export const getPrivacyPageContent = cache(
  page('privacy', PrivacyPageContentSchema),
)
export const getLegalPageContent = cache(
  page('legal', PrivacyPageContentSchema),
)
export const getServicesPageContent = cache(
  page('services', ServicesIndexContentSchema),
)

/** Slugs de toutes les prestations, toutes langues confondues. */
export const listServiceSlugs = cache(async (): Promise<string[]> => {
  const slugs = new Set<string>()
  for (const locale of LOCALES) {
    const dir = path.join(CONTENT_DIR, locale, SERVICES_DIR)
    const files = await fs.readdir(dir).catch(() => [] as string[])
    files
      .filter((f) => f.endsWith('.json'))
      .forEach((f) => slugs.add(f.replace(/\.json$/, '')))
  }
  return [...slugs].sort()
})

export const getServiceContent = cache(
  async (
    slug: string,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<ServiceContent | null> => {
    if (!/^[a-z0-9-]+$/.test(slug)) return null
    const raw = await readLocalized(locale, `${SERVICES_DIR}/${slug}.json`)
    if (!raw) return null
    return parse(
      ServiceContentSchema,
      { slug, ...(raw as object) },
      `${locale}/${SERVICES_DIR}/${slug}`,
    )
  },
)

/** Prestation visible sur le site, sans ses formules masquées (null sinon). */
export function visibleService(
  s: ServiceContent | null,
): ServiceContent | null {
  if (!s || !s.published) return null
  const plans = s.plans.filter((p) => !p.hidden)
  return plans.length ? { ...s, plans } : null
}

/** Prestations visibles, triées par ordre d'affichage. */
export const getServices = cache(async (locale: Locale = DEFAULT_LOCALE) => {
  const slugs = await listServiceSlugs()
  const all = await Promise.all(slugs.map((s) => getServiceContent(s, locale)))
  return all
    .map(visibleService)
    .filter((s): s is ServiceContent => s !== null)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
})

export const toServiceCard = (s: ServiceContent): ServiceCardData => ({
  slug: s.slug,
  href: `/services/${s.slug}`,
  title: s.card.title || s.title.toUpperCase(),
  cover: s.card.cover,
  ctaLabel: s.card.ctaLabel,
})
