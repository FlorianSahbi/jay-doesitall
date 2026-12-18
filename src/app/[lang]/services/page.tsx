// @path: src/app/[lang]/services/page.tsx
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import ServiceCard from '@/components/shared/ServiceCard'
import StickyHeroSection from '@/components/shared/StickyHeroSection'
import JsonLd from '@/components/seo/JsonLd'
import { Stagger, StaggerItem } from '@/components/motion'
import {
  getGlobalsContent,
  getServices,
  getServicesPageContent,
  toServiceCard,
} from '@/content/loader'
import { normalizeLocale } from '@/i18n/locales'
import {
  breadcrumbLd,
  buildMetadata,
  ldGraph,
  serviceLd,
  webPageLd,
} from '@/lib/seo'
import { pageUrl } from '@/lib/site'

type Props = { params: Promise<{ lang: string }> }
const PATH = '/services'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = normalizeLocale((await params).lang)
  const d = await getServicesPageContent(lang)
  return buildMetadata({
    locale: lang,
    path: PATH,
    seo: d.seo,
    fallbackTitle: d.title,
    fallbackDescription: d.intro,
    image: d.hero.cover.desktop,
  })
}

export default async function ServicesPage({ params }: Props) {
  const lang = normalizeLocale((await params).lang)
  setRequestLocale(lang)
  const [d, services, g] = await Promise.all([
    getServicesPageContent(lang),
    getServices(lang),
    getGlobalsContent(lang),
  ])
  const cards = services.map(toServiceCard)

  return (
    <>
      <JsonLd
        data={ldGraph(
          {
            ...webPageLd({
              type: 'CollectionPage',
              locale: lang,
              path: PATH,
              name: d.seo.title || d.title,
              description: d.seo.description || d.intro,
              image: d.hero.cover.desktop,
            }),
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: services.map((s, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: s.title,
                url: pageUrl(lang, `/services/${s.slug}`),
              })),
            },
          },
          ...services.map((s) => serviceLd(s, lang)),
          breadcrumbLd(lang, PATH, [
            { name: g.ui.homeLabel, path: '' },
            { name: d.kicker, path: PATH },
          ]),
        )}
      />

      <StickyHeroSection
        coverDesktop={d.hero.cover.desktop}
        coverMobile={d.hero.cover.mobile}
        alt={d.hero.alt ?? ''}
        kicker={d.kicker}
        title={d.title}
        intro={<p>{d.intro}</p>}
      >
        <Stagger className="grid grid-cols-1 gap-4 gap-y-6 md:mt-16 md:grid-cols-2 lg:gap-8">
          {cards.map((c) => (
            <StaggerItem key={c.href}>
              <ServiceCard
                className="aspect-[311/420] lg:aspect-square"
                headingLevel="h2"
                href={c.href}
                title={c.title}
                cover={c.cover}
                ctaLabel={c.ctaLabel}
              />
            </StaggerItem>
          ))}
        </Stagger>
      </StickyHeroSection>
    </>
  )
}
