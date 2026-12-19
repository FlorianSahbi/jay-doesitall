// @path: src/components/motion/Parallax.tsx
'use client'

import {
  m,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'framer-motion'
import { useRef } from 'react'

type ParallaxProps = HTMLMotionProps<'div'> & {
  /** Amplitude du déplacement en px (négatif = monte plus vite que le scroll). */
  offset?: number
}

/** Décale verticalement son contenu en fonction du scroll (effet de profondeur). */
export function Parallax({
  offset = 60,
  style,
  children,
  ...rest
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const raw = useTransform(scrollYProgress, [0, 1], [offset, -offset])
  const y = useSpring(raw, { stiffness: 120, damping: 30, mass: 0.4 })
  return (
    <m.div ref={ref} style={{ ...style, y: reduce ? 0 : y }} {...rest}>
      {children}
    </m.div>
  )
}

type ParallaxMediaProps = HTMLMotionProps<'div'> & {
  /** Intensité en % de la hauteur du cadre. */
  strength?: number
  /** Zoom appliqué pour éviter les bords vides. */
  scale?: number
}

/**
 * Image qui défile moins vite que son cadre (le cadre reste fixe, l'image glisse dedans).
 * Le cadre parent doit être `relative overflow-hidden`.
 */
export function ParallaxMedia({
  strength = 10,
  scale = 1.18,
  className = '',
  children,
  ...rest
}: ParallaxMediaProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${strength}%`, `${strength}%`],
  )
  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden ${className}`}>
      <m.div
        className="absolute inset-0"
        style={reduce ? undefined : { y, scale }}
        {...rest}
      >
        {children}
      </m.div>
    </div>
  )
}
