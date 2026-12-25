// @path: src/app/[lang]/layout.tsx
import { isIndexable } from '@/lib/env'
import type { Metadata, Viewport } from 'next'
import { Poppins, Mohave } from 'next/font/google'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import './globals.css'
import Footer from '@/components/globals/Footer'
import Navigation from '@/components/globals/Navigation'
import MotionProvider from '@/components/motion/MotionProvider'
import ScrollProgress from '@/components/motion/ScrollProgress'
import JsonLd from '@/components/seo/JsonLd'
import { getGlobalsContent } from '@/content/loader'
import { LOCALES, LOCALE_SET, type Locale } from '@/i18n/locales'
import { ldGraph, personLd, websiteLd } from '@/lib/seo'
import { SITE_NAME, SITE_URL } from '@/lib/site'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
})
const mohave = Mohave({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-mohave',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  authors: [{ name: 'Jérémie Seck', url: SITE_URL }],
  creator: 'Jérémie Seck',
  robots: isIndexable()
    ? { index: true, follow: true, 'max-image-preview': 'large' }
    : { index: false, follow: false },
  verification: { google: 'f1cAwSj1MGMn5rJoMf_cylnu3-3kKGfiNvegCYh4H8Y' },
}

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  colorScheme: 'light',
}

export const dynamicParams = false
// Pages régénérées toutes les 12 h : durées qui augmentent au 1er janvier (jetons {{n@année}}).
export const revalidate = 43200

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang: rawLang } = await params
  if (!LOCALE_SET.has(rawLang)) notFound()
  const lang = rawLang as Locale
  setRequestLocale(lang)

  const g = await getGlobalsContent(lang)

  return (
    <html lang={lang}>
      <head>
        <link
          rel="alternate"
          type="text/plain"
          title="llms.txt"
          href="/llms.txt"
        />
      </head>
      <body className={`${poppins.variable} ${mohave.variable} antialiased`}>
        <JsonLd data={ldGraph(personLd(g, lang), websiteLd())} />
        <NextIntlClientProvider locale={lang}>
          <MotionProvider>
            <ScrollProgress />
            <div className="grid-layout min-h-screen">
              <Navigation
                menu={g.menu}
                openLabel={g.openLabel}
                closeLabel={g.closeLabel}
                navLabel={g.navLabel}
                brand={g.brand}
                hideOnScroll={false}
              />
              <main className="contents">{children}</main>
              <Footer
                menu={g.menu}
                socials={g.socials}
                followLabel={g.followLabel}
                copyright={g.copyright}
                privacyLabel={g.ui.privacyLabel}
                legalLabel={g.ui.legalLabel}
              />
            </div>
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
