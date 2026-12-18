// @path: src/app/sitemap.ts
import type { MetadataRoute } from 'next'
import { listServiceSlugs } from '@/content/loader'
import { DEFAULT_LOCALE, LOCALES } from '@/i18n/locales'
import { HTML_LANG, pageUrl } from '@/lib/site'

/** Généré au build : chaque prestation ajoutée dans l'admin y apparaît automatiquement. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await listServiceSlugs()
  const paths: { path: string; priority: number }[] = [
    { path: '', priority: 1 },
    { path: '/services', priority: 0.9 },
    ...slugs.map((s) => ({ path: `/services/${s}`, priority: 0.9 })),
    { path: '/about', priority: 0.7 },
    { path: '/contact', priority: 0.6 },
  ]
  const lastModified = new Date()

  return paths.flatMap(({ path, priority }) =>
    LOCALES.map((locale) => ({
      url: pageUrl(locale, path),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority:
        locale === DEFAULT_LOCALE
          ? priority
          : Math.round(priority * 0.9 * 10) / 10,
      alternates: {
        languages: {
          ...Object.fromEntries(
            LOCALES.map((l) => [HTML_LANG[l], pageUrl(l, path)]),
          ),
          'x-default': pageUrl(DEFAULT_LOCALE, path),
        },
      },
    })),
  )
}
