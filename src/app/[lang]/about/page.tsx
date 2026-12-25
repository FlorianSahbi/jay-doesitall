// @path: src/app/[lang]/about/page.tsx
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import AboutHero from '@/components/about/AboutHero'
import AboutLocations from '@/components/about/AboutLocations'
import AboutPartners from '@/components/about/AboutPartners'
import AboutReasons from '@/components/about/AboutReasons'
import JsonLd from '@/components/seo/JsonLd'
import { getAboutPageContent, getGlobalsContent } from '@/content/loader'
import { normalizeLocale } from '@/i18n/locales'
import { breadcrumbLd, buildMetadata, ldGraph, webPageLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'

type Props = { params: Promise<{ lang: string }> }

export const revalidate = 43200 // 12 h : durées qui augmentent au 1er janvier
const PATH = '/about'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = normalizeLocale((await params).lang)
  const d = await getAboutPageContent(lang)
  return buildMetadata({
    locale: lang,
    path: PATH,
    seo: d.seo,
    fallbackTitle: d.hero.title,
    fallbackDescription: d.hero.paragraphs[0],
    image: d.hero.cover,
  })
}

export default async function AboutPage({ params }: Props) {
  const lang = normalizeLocale((await params).lang)
  setRequestLocale(lang)
  const [d, g] = await Promise.all([
    getAboutPageContent(lang),
    getGlobalsContent(lang),
  ])

  return (
    <>
      <JsonLd
        data={ldGraph(
          webPageLd({
            type: 'AboutPage',
            locale: lang,
            path: PATH,
            name: d.seo.title || d.hero.title,
            description: d.seo.description,
            image: d.hero.cover,
            mainEntityId: `${SITE_URL}/#person`,
          }),
          breadcrumbLd(lang, PATH, [
            { name: g.ui.homeLabel, path: '' },
            { name: d.hero.kicker, path: PATH },
          ]),
        )}
      />
      <AboutHero data={d.hero} keywordLinks={g.keywordLinks} />
      <AboutReasons data={d.reasons} />
      <AboutLocations data={d.locations} websiteLabel={g.ui.websiteLabel} />
      <AboutPartners data={d.partners} keywordLinks={g.keywordLinks} />
    </>
  )
}
