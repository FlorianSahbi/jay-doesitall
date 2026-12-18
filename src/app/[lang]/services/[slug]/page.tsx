// @path: src/app/[lang]/services/[slug]/page.tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import ServicePlanCard from '@/components/shared/ServicePlanCard'
import StickyHeroSection from '@/components/shared/StickyHeroSection'
import JsonLd from '@/components/seo/JsonLd'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import {
  getGlobalsContent,
  getServiceContent,
  getServicesPageContent,
  listServiceSlugs,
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

export async function generateStaticParams() {
  const slugs = await listServiceSlugs()
  return LOCALES.flatMap((lang) => slugs.map((slug) => ({ lang, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: raw, slug } = await params
  const lang = normalizeLocale(raw)
  const s = await getServiceContent(slug, lang)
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

  const [s, g, index] = await Promise.all([
    getServiceContent(slug, lang),
    getGlobalsContent(lang),
    getServicesPageContent(lang),
  ])
  if (!s) notFound()
  const path = `/services/${slug}`
  const cols =
    s.plans.length >= 3
      ? 'lg:grid-cols-3'
      : s.plans.length === 2
        ? 'md:grid-cols-2'
        : ''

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
        <Stagger className={`grid grid-cols-1 gap-4 gap-y-6 lg:gap-8 ${cols}`}>
          {s.plans.map((p, i) => (
            <StaggerItem key={p.title}>
              <ServicePlanCard
                href={`/contact?prestation=${slug}&formule=${i + 1}#formulaire`}
                ctaLabel={g.ui.choosePlanLabel}
                title={p.title}
                price={p.price}
                features={p.features}
                type={p.type}
                highlighted={p.highlighted}
              />
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-10 flex flex-col items-center gap-6 text-center">
          <Link
            href={`/contact?prestation=${slug}#formulaire`}
            className="btn-yellow-fill"
          >
            {s.ctaLabel || g.ui.bookLabel}
          </Link>
          <Link href="/services" className="link-black text-cta-l">
            {g.ui.backToServices}
          </Link>
        </Reveal>
      </StickyHeroSection>
    </>
  )
}
