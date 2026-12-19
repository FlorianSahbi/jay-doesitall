// @path: src/app/[lang]/(home)/page.tsx
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import HomeHero from '@/components/home/HomeHero'
import HomeServices from '@/components/home/HomeServices'
import HomeTestimonials from '@/components/home/HomeTestimonials'
import HomeWhyMe from '@/components/home/HomeWhyMe'
import JsonLd from '@/components/seo/JsonLd'
import {
  getGlobalsContent,
  getHomePageContent,
  getServices,
  toServiceCard,
} from '@/content/loader'
import { normalizeLocale } from '@/i18n/locales'
import { videoSources } from '@/lib/media'
import { breadcrumbLd, buildMetadata, ldGraph, webPageLd } from '@/lib/seo'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = normalizeLocale((await params).lang)
  const d = await getHomePageContent(lang)
  return buildMetadata({
    locale: lang,
    path: '',
    seo: d.seo,
    fallbackTitle: `${d.hero.title} - ${d.hero.subtitle}`,
    fallbackDescription: d.hero.about.text.slice(0, 155),
    image: d.hero.backgroundImage,
  })
}

export default async function HomePage({ params }: Props) {
  const lang = normalizeLocale((await params).lang)
  setRequestLocale(lang)

  const [d, services, g] = await Promise.all([
    getHomePageContent(lang),
    getServices(lang),
    getGlobalsContent(lang),
  ])
  const cards = services.filter((s) => s.showOnHome).map(toServiceCard)

  return (
    <>
      <JsonLd
        data={ldGraph(
          webPageLd({
            locale: lang,
            path: '',
            name: d.seo.title || d.hero.title,
            description: d.seo.description,
            image: d.hero.backgroundImage,
          }),
          breadcrumbLd(lang, '', [{ name: d.hero.title, path: '' }]),
        )}
      />
      <HomeHero
        data={d.hero}
        videoSources={videoSources(d.hero.backgroundVideo)}
      />
      <HomeServices data={d.services} cards={cards} marquee={d.marquee} />
      <HomeTestimonials
        data={d.testimonials}
        previousLabel={g.ui.previousLabel}
        nextLabel={g.ui.nextLabel}
      />
      <HomeWhyMe data={d.whyMe} />
    </>
  )
}
