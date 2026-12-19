// @path: src/i18n/request.ts
import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { routing } from './routing'

// La locale vient du segment [lang] (via setRequestLocale) ou du middleware.
// Sans cette lecture de requestLocale, les composants serveur (Link, getLocale)
// retombaient sur le français, y compris sur les pages anglaises.
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale

  return { locale, messages: {} }
})
