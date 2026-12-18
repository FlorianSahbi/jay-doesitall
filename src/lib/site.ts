// @path: src/lib/site.ts
import type { Locale } from '@/i18n/locales'

/** URL canonique du site, sans slash final. Surchargeable par NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.jaydoesitall.com'
).replace(/\/+$/, '')

export const SITE_NAME = 'Jay Doesitall'

export const OG_LOCALE: Record<Locale, string> = { fr: 'fr_FR', en: 'en_US' }
export const HTML_LANG: Record<Locale, string> = { fr: 'fr-FR', en: 'en-GB' }

/** URL absolue d'une page localisée. `path` commence par « / » ou est vide. */
export const pageUrl = (locale: Locale, path = '') =>
  `${SITE_URL}/${locale}${path === '/' ? '' : path}`

export const absoluteUrl = (src: string) =>
  /^https?:\/\//.test(src)
    ? src
    : `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`
