// @path: src/app/sitemap.ts
import type { MetadataRoute } from 'next'
import { getServices } from '@/content/loader'
import { DEFAULT_LOCALE, LOCALES } from '@/i18n/locales'
import { contentLastModified } from '@/lib/lastmod'
import { HTML_LANG, pageUrl } from '@/lib/site'

/** Généré au build : chaque prestation ajoutée dans l'admin y apparaît automatiquement. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Prestations visibles seulement (les prestations retirées redirigent)
  const slugs = (await getServices(DEFAULT_LOCALE)).map((s) => s.slug)
  const paths: { path: string; priority: number }[] = [
    { path: '', priority: 1 },
    { path: '/services', priority: 0.9 },
    ...slugs.map((s) => ({ path: `/services/${s}`, priority: 0.9 })),
    { path: '/about', priority: 0.7 },
    { path: '/contact', priority: 0.6 },
    { path: '/privacy', priority: 0.3 },
    { path: '/legal', priority: 0.2 },
  ]
  return paths.flatMap(({ path, priority }) => {
    // Date réelle du dernier changement de contenu (omise si inconnue)
    const lastModified = contentLastModified(path)
    return LOCALES.map((locale) => ({
      url: pageUrl(locale, path),
      ...(lastModified ? { lastModified } : {}),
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
    }))
  })
}
