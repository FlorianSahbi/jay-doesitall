// @path: src/components/motion/SplitText.tsx
// Composant serveur : animation 100 % CSS, visible même avant l'hydratation.
import type { CSSProperties, ElementType } from 'react'

type SplitTextProps = {
  text: string
  as?: ElementType
  className?: string
  /** Délai initial en ms. */
  delay?: number
  /** Écart entre deux lettres en ms. */
  step?: number
  by?: 'letter' | 'word'
}

/**
 * Titre qui se révèle lettre par lettre (montée + défloutage).
 * Inspiré de « Text Animate / Split Text » (catalogue 21st.dev).
 * Le texte complet reste lisible par les lecteurs d'écran et les robots.
 */
export default function SplitText({
  text,
  as: Tag = 'span',
  className = '',
  delay = 0,
  step = 35,
  by = 'letter',
}: SplitTextProps) {
  const words = text.split(' ')
  let i = 0
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span key={w} className="inline-block whitespace-nowrap">
            {(by === 'word' ? [word] : [...word]).map((ch) => {
              const style = {
                '--d': `${delay + i++ * step}ms`,
              } as CSSProperties
              return (
                <span key={i} className="split-char" style={style}>
                  {ch}
                </span>
              )
            })}
            {w < words.length - 1 && '\u00a0'}
          </span>
        ))}
      </span>
    </Tag>
  )
}
