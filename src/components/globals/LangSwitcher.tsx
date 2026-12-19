// @path: src/components/globals/LangSwitcher.tsx
'use client'

import { useMemo } from 'react'
import { useLocale } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'

/**
 * Libellé dans la langue cible, comme le veut l'usage pour un sélecteur de langue.
 * Le nom accessible commence par le texte affiché (« EN ») : WCAG 2.5.3.
 */
const SWITCH_LABEL: Record<string, string> = {
  fr: 'Version française',
  en: 'English version',
}

export default function LangSwitcher({ className }: { className?: string }) {
  const locale = useLocale()
  const otherLocale = useMemo(() => (locale === 'fr' ? 'en' : 'fr'), [locale])
  const pathname = usePathname()

  const href = useMemo(() => {
    if (typeof window === 'undefined') return pathname
    return pathname + window.location.search + window.location.hash
  }, [pathname])

  const base = 'uppercase text-cta-s lg:text-cta-l'
  const pill =
    'rounded-full px-3 py-1.5 bg-black/70 text-white ring-1 ring-black/10 hover:bg-black'
  const finalClassName = [base, pill, className].filter(Boolean).join(' ')

  return (
    <Link
      href={href}
      locale={otherLocale}
      scroll={false}
      aria-label={`${otherLocale.toUpperCase()}, ${SWITCH_LABEL[otherLocale]}`}
      lang={otherLocale}
      hrefLang={otherLocale}
      className={finalClassName}
    >
      {otherLocale.toUpperCase()}
    </Link>
  )
}
