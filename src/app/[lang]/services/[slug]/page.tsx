// @path: src/app/[lang]/services/[slug]/page.tsx
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import CompareTable from '@/components/services/CompareTable'
import FormulaCard from '@/components/services/FormulaCard'
import OtherServices from '@/components/services/OtherServices'
import StickyHeroSection from '@/components/shared/StickyHeroSection'
import JsonLd from '@/components/seo/JsonLd'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import {
  getGlobalsContent,
  getServiceContent,
  getServices,
  getServicesPageContent,
  listServiceSlugs,
  visibleService,
} from '@/content/loader'
import { LOCALES, normalizeLocale } from '@/i18n/locales'
import {
  breadcrumbLd,
  buildMetadata,
  ldGraph,
  serviceId,
  serviceLd,
  webPageLd,
} from '@/lib/seo'

type Props = { params: Promise<{ lang: string; slug: string }> }

export const dynamicParams = false
export const revalidate = 43200 // 12 h : état des inscriptions (dates limites)

export async function generateStaticParams() {
  const slugs = await listServiceSlugs()
  return LOCALES.flatMap((lang) => slugs.map((slug) => ({ lang, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: raw, slug } = await params
  const lang = normalizeLocale(raw)
  const s = visibleService(await getServiceContent(slug, lang))
  if (!s) return {}
  return buildMetadata({
    locale: lang,
    path: `/services/${slug}`,
    seo: s.seo,
    fallbackTitle: s.title,
    fallbackDescription: s.description,
    image: s.hero.cover.desktop,
  })
}

export default async function ServiceSlugPage({ params }: Props) {
  const { lang: raw, slug } = await params
  const lang = normalizeLocale(raw)
  setRequestLocale(lang)

  const [content, g, index, services] = await Promise.all([
    getServiceContent(slug, lang),
    getGlobalsContent(lang),
    getServicesPageContent(lang),
    getServices(lang),
  ])
  if (!content) notFound()
  const s = visibleService(content)
  // Prestation retirée du site : son ancienne adresse mène à la page Prestations.
  if (!s) permanentRedirect(`/${lang}/services`)
  const path = `/services/${slug}`
  const labels = {
    included: g.ui.includedLabel,
    extras: g.ui.extrasLabel,
    details: g.ui.detailsLabel,
    closed: g.ui.closedLabel,
    cta: s.ctaLabel || g.ui.choosePlanLabel,
  }
  const single = s.plans.length === 1

  return (
    <>
      <JsonLd
        data={ldGraph(
          webPageLd({
            locale: lang,
            path,
            name: s.seo.title || s.title,
            description: s.seo.description || s.description,
            image: s.hero.cover.desktop,
            mainEntityId: serviceId(slug),
          }),
          serviceLd(s, lang),
          breadcrumbLd(lang, path, [
            { name: g.ui.homeLabel, path: '' },
            { name: index.kicker, path: '/services' },
            { name: s.title, path },
          ]),
        )}
      />

      <StickyHeroSection
        coverDesktop={s.hero.cover.desktop}
        coverMobile={s.hero.cover.mobile}
        alt={s.title}
        kicker={s.kicker}
        title={s.title.toUpperCase()}
        intro={<p>{s.description}</p>}
      >
        <Stagger
          className={`grid grid-cols-1 gap-6 lg:gap-8 ${single ? 'mx-auto max-w-2xl' : 'lg:grid-cols-2'}`}
        >
          {s.plans.map((p, i) => (
            <StaggerItem key={p.title}>
              <FormulaCard
                plan={p}
                href={`/contact?prestation=${slug}&formule=${i + 1}#formulaire`}
                labels={labels}
              />
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal>
          <CompareTable
            services={services}
            labels={index.compare}
            currentSlug={slug}
            currentLabel={g.ui.compareCurrentLabel}
          />
        </Reveal>

        <OtherServices
          services={(() => {
            // Ordre du site, en commençant par la prestation suivante : on enchaîne de l'une à l'autre.
            const i = services.findIndex((o) => o.slug === slug)
            return [
              ...services.slice(i + 1),
              ...services.slice(0, Math.max(i, 0)),
            ]
          })()}
          title={g.ui.otherServicesTitle}
          closedLabel={g.ui.closedLabel}
          previousLabel={g.ui.previousLabel}
          nextLabel={g.ui.nextLabel}
        />

        <Reveal className="mt-16 flex justify-center">
          <Link href="/services" className="link-black text-cta-l">
            {g.ui.backToServices}
          </Link>
        </Reveal>
      </StickyHeroSection>
    </>
  )
}
