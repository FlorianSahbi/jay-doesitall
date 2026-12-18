// @path: src/components/motion/Stagger.tsx
'use client'

import { m, type HTMLMotionProps, type Variants } from 'framer-motion'
import { EASE_OUT } from './ease'

const container = (stagger: number, delay: number): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
})

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.97, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.8, ease: EASE_OUT },
  },
}

type StaggerProps = HTMLMotionProps<'div'> & {
  stagger?: number
  delay?: number
  amount?: number
  as?: 'div' | 'ul'
}

/** Grille dont les enfants `StaggerItem` apparaissent en cascade à l'entrée dans l'écran. */
export function Stagger({
  stagger = 0.12,
  delay = 0,
  amount = 0.2,
  as = 'div',
  children,
  ...rest
}: StaggerProps) {
  const props = {
    initial: 'hidden',
    whileInView: 'visible',
    viewport: { once: true, amount },
    variants: container(stagger, delay),
  } as const
  if (as === 'ul') {
    return (
      <m.ul {...props} {...(rest as HTMLMotionProps<'ul'>)}>
        {children}
      </m.ul>
    )
  }
  return (
    <m.div {...props} {...rest}>
      {children}
    </m.div>
  )
}

export function StaggerItem({
  as = 'div',
  ...rest
}: HTMLMotionProps<'div'> & { as?: 'div' | 'li' }) {
  if (as === 'li')
    return <m.li variants={staggerItem} {...(rest as HTMLMotionProps<'li'>)} />
  return <m.div variants={staggerItem} {...rest} />
}
