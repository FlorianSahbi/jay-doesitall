// @path: src/components/motion/MotionProvider.tsx
'use client'

import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import type { ReactNode } from 'react'

/**
 * Charge le moteur d'animation à la demande (LazyMotion + composants `m`)
 * et coupe les transformations si l'utilisateur préfère réduire les animations.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
