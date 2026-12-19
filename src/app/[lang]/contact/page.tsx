// @path: src/app/[lang]/contact/page.tsx
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import StickyHeroSection from '@/components/shared/StickyHeroSection'
import JsonLd from '@/components/seo/JsonLd'
import ContactForm from '@/components/contact/ContactForm'
import {
  getContactPageContent,
  getGlobalsContent,
  getServices,
} from '@/content/loader'
import { normalizeLocale } from '@/i18n/locales'
import { serverEnv } from '@/lib/env'
import { breadcrumbLd, buildMetadata, ldGraph, webPageLd } from '@/lib/seo'

type Props = { params: Promise<{ lang: string }> }
const PATH = '/contact'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = normalizeLocale((await params).lang)
  const d = await getContactPageContent(lang)
  return buildMetadata({
    locale: lang,
    path: PATH,
    seo: d.seo,
    fallbackTitle: d.title,
    fallbackDescription: d.intro.replace('{email}', d.email),
    image: d.hero.cover.desktop,
  })
}

/** Remplace `{email}` dans le texte par un lien mailto. */
function IntroWithEmail({ text, email }: { text: string; email: string }) {
  const [before, after] = text.split('{email}')
  if (after === undefined || !email)
    return <p>{text.replace('{email}', email)}</p>
  return (
    <p>
      {before}
      <a href={`mailto:${email}`} className="link-black">
        {email}
      </a>
      {after}
    </p>
  )
}

export default async function ContactPage({ params }: Props) {
  const lang = normalizeLocale((await params).lang)
  setRequestLocale(lang)
  const [d, g, services] = await Promise.all([
    getContactPageContent(lang),
    getGlobalsContent(lang),
    getServices(lang),
  ])

  return (
    <>
      <JsonLd
        data={ldGraph(
          webPageLd({
            type: 'ContactPage',
            locale: lang,
            path: PATH,
            name: d.seo.title || d.title,
            description: d.seo.description,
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
        intro={<IntroWithEmail text={d.intro} email={d.email} />}
      >
        {/* Sans clé Resend, le formulaire intégré ne peut rien envoyer :
            on renvoie vers le formulaire externe, comme avant. */}
        {serverEnv().RESEND_API_KEY ? (
          <ContactForm
            content={d.form}
            locale={lang}
            email={d.email || g.identity.email}
            services={services.map((s) => ({
              slug: s.slug,
              title: s.title,
              plans: s.plans.map((p) => ({ title: p.title, price: p.price })),
            }))}
          />
        ) : (
          <div id="formulaire">
            <a
              href={d.cta.href}
              className="btn-yellow-fill"
              target="_blank"
              rel="noopener noreferrer"
            >
              {d.cta.label}
            </a>
          </div>
        )}
      </StickyHeroSection>
    </>
  )
}
