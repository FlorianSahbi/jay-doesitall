// @path: src/components/motion/Marquee.tsx
// Composant serveur : défilement infini 100 % CSS, en pause au survol.
import type { CSSProperties, ReactNode } from 'react'

type MarqueeProps = {
  children: ReactNode
  reverse?: boolean
  /** Durée d'un tour complet, en secondes. */
  duration?: number
  gap?: string
  className?: string
  pauseOnHover?: boolean
}

/**
 * Inspiré de « Marquee » (Magic UI, catalogue 21st.dev).
 * Le contenu est dupliqué une fois (copie masquée aux lecteurs d'écran).
 * En mode « animations réduites », la bande devient un simple défilement horizontal.
 */
export default function Marquee({
  children,
  reverse = false,
  duration = 40,
  gap = '1rem',
  className = '',
  pauseOnHover = true,
}: MarqueeProps) {
  const style = { '--duration': `${duration}s`, '--gap': gap } as CSSProperties
  return (
    <div
      className={`marquee group ${pauseOnHover ? 'marquee-pause' : ''} ${className}`}
      style={style}
    >
      <div className={`marquee-track ${reverse ? 'marquee-reverse' : ''}`}>
        <div className="marquee-group">{children}</div>
        <div className="marquee-group" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}
