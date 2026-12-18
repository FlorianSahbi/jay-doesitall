// @path: src/components/motion/Reveal.tsx
'use client'

import { m, type HTMLMotionProps } from 'framer-motion'
import { EASE_OUT } from './ease'

type RevealProps = HTMLMotionProps<'div'> & {
  delay?: number
  /** Décalage vertical de départ, en px. */
  y?: number
  /** Flou de départ, en px. */
  blur?: number
  duration?: number
  once?: boolean
  amount?: number
}

/**
 * Apparition au scroll : fondu + montée + défloutage.
 * Inspiré de « Blur Fade » (Magic UI, catalogue 21st.dev).
 */
export default function Reveal({
  delay = 0,
  y = 24,
  blur = 8,
  duration = 0.8,
  once = true,
  amount = 0.25,
  children,
  ...rest
}: RevealProps) {
  return (
    <m.div
      initial={{ opacity: 0, y, filter: `blur(${blur}px)` }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once, amount }}
      transition={{ duration, delay, ease: EASE_OUT }}
      {...rest}
    >
      {children}
    </m.div>
  )
}
