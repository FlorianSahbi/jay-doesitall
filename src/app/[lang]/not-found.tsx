// @path: src/app/[lang]/not-found.tsx
import { getLocale } from 'next-intl/server'
import NotFoundHero from '@/components/shared/NotFoundHero'
import { getGlobalsContent } from '@/content/loader'
import { normalizeLocale } from '@/i18n/locales'

export default async function NotFoundPage() {
  const lang = normalizeLocale(await getLocale())
  const { ui } = await getGlobalsContent(lang)
  return (
    <NotFoundHero
      backgroundImage="/seed/home/home_hero.jpg"
      title={ui.notFoundTitle}
      subtitle={ui.notFoundSubtitle}
      ctaLabel={ui.notFoundCta}
      ctaHref="/"
    />
  )
}
