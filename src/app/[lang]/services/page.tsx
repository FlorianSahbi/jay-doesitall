// @path: src/app/[lang]/services/page.tsx
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import CompareTable from '@/components/services/CompareTable'
import Faq from '@/components/services/Faq'
import FormulaCard from '@/components/services/FormulaCard'
import StickyHeroSection from '@/components/shared/StickyHeroSection'
import JsonLd from '@/components/seo/JsonLd'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import {
  getGlobalsContent,
  getServices,
  getServicesPageContent,
} from '@/content/loader'
import { normalizeLocale } from '@/i18n/locales'
import {
  breadcrumbLd,
  buildMetadata,
  faqLd,
  ldGraph,
  serviceLd,
  webPageLd,
} from '@/lib/seo'
import { pageUrl } from '@/lib/site'

type Props = { params: Promise<{ lang: string }> }
const PATH = '/services'

// État des inscriptions (dates limites) recalculé régulièrement
export const revalidate = 43200 // 12 h : état des inscriptions (dates limites)

const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = normalizeLocale((await params).lang)
  const d = await getServicesPageContent(lang)
  return buildMetadata({
    locale: lang,
    path: PATH,
    seo: d.seo,
    fallbackTitle: d.title,
    fallbackDescription: paragraphs(d.intro)[0],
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
  const labels = {
    included: g.ui.includedLabel,
    extras: g.ui.extrasLabel,
    details: g.ui.detailsLabel,
    closed: g.ui.closedLabel,
    cta: g.ui.choosePlanLabel,
  }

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
              description: d.seo.description || paragraphs(d.intro)[0],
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
          ...faqLd(d.faq, lang, PATH),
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
        intro={
          <div className="space-y-4">
            {paragraphs(d.intro).map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        }
      >
        <Stagger className="grid grid-cols-1 gap-6 md:mt-12 lg:grid-cols-2 lg:gap-8">
          {services.flatMap((s) =>
            s.plans.map((p, i) => (
              <StaggerItem key={`${s.slug}-${p.title}`}>
                <FormulaCard
                  plan={p}
                  description={s.plans.length === 1 ? s.description : undefined}
                  href={`/contact?prestation=${s.slug}&formule=${i + 1}#formulaire`}
                  detailsHref={`/services/${s.slug}`}
                  labels={labels}
                />
              </StaggerItem>
            )),
          )}
        </Stagger>

        <Reveal>
          <CompareTable services={services} labels={d.compare} />
        </Reveal>

        <Reveal>
          <Faq faq={d.faq} />
        </Reveal>
      </StickyHeroSection>
    </>
  )
}
