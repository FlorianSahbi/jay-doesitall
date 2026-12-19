// @path: src/app/[lang]/privacy/page.tsx
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import StickyHeroSection from '@/components/shared/StickyHeroSection'
import JsonLd from '@/components/seo/JsonLd'
import { getGlobalsContent, getPrivacyPageContent } from '@/content/loader'
import { normalizeLocale } from '@/i18n/locales'
import { breadcrumbLd, buildMetadata, ldGraph, webPageLd } from '@/lib/seo'

type Props = { params: Promise<{ lang: string }> }

const PATH = '/privacy'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = normalizeLocale((await params).lang)
  const d = await getPrivacyPageContent(lang)
  return buildMetadata({
    locale: lang,
    path: PATH,
    seo: d.seo,
    fallbackTitle: d.title,
    fallbackDescription: d.intro,
    image: d.hero.cover.desktop,
  })
}

export default async function PrivacyPage({ params }: Props) {
  const lang = normalizeLocale((await params).lang)
  setRequestLocale(lang)
  const [d, g] = await Promise.all([
    getPrivacyPageContent(lang),
    getGlobalsContent(lang),
  ])

  return (
    <>
      <JsonLd
        data={ldGraph(
          webPageLd({
            locale: lang,
            path: PATH,
            name: d.seo.title || d.title,
            description: d.seo.description || d.intro,
            image: d.hero.cover.desktop,
          }),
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
        <div className="max-w-3xl space-y-10">
          {d.sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-title-3 mb-4 uppercase">{s.title}</h2>
              <div className="text-body-l-reg space-y-4">
                {s.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
          {d.updatedAt && (
            <p className="text-caption">
              {`${d.updatedLabel}${lang === 'fr' ? '\u00a0:' : ':'} ${d.updatedAt}`}
            </p>
          )}
        </div>
      </StickyHeroSection>
    </>
  )
}
