// @path: src/lib/linkifyKeywords.tsx
import type { ReactNode } from 'react'
import type { KeywordLink } from '@/content/schemas/globals'

/**
 * Transforme les mots-clés (Instagram, On, Powerbar…) en liens.
 * La liste est éditable dans l'admin : Réglages globaux > Liens automatiques.
 */
export function linkifyKeywords(text: string, links: KeywordLink[]): ReactNode {
  if (!links.length) return text
  const map = new Map(links.map((l) => [l.keyword, l.href]))
  const escaped = links
    .map((l) => l.keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')
  // \b évite de transformer « On » à l'intérieur de « Ontario » ou « bonjour ».
  const parts = text.split(new RegExp(`\\b(${escaped})\\b`, 'g'))
  return parts.map((part, i) => {
    const href = map.get(part)
    if (!href) return part
    return (
      <a
        key={i}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-yellow inline-block font-bold transition-opacity hover:opacity-80"
      >
        {part}
      </a>
    )
  })
}
