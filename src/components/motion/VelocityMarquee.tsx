// @path: src/components/motion/VelocityMarquee.tsx
'use client'

import {
  m,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from 'framer-motion'

/**
 * Bandeau de texte qui défile lentement en continu et accélère doucement
 * avec le scroll, sans changer de sens.
 * Inspiré de « Scroll Based Velocity » (Magic UI, catalogue 21st.dev).
 */
export default function VelocityMarquee({
  items,
  baseVelocity = 1.2,
  boost = 1.5,
  className = '',
}: {
  items: string[]
  /** Vitesse de base, en % de la bande par seconde. */
  baseVelocity?: number
  /** Accélération max ajoutée par le scroll (multiplicateur). */
  boost?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), {
    damping: 60,
    stiffness: 90,
    mass: 1.5,
  })
  const factor = useTransform(velocity, [-2000, 0, 2000], [boost, 0, boost])
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`)

  useAnimationFrame((_, delta) => {
    if (reduce) return
    const move = -baseVelocity * (1 + factor.get()) * (delta / 1000)
    baseX.set(baseX.get() + move)
  })

  const line = items.join('  •  ') + '  •  '
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <span className="sr-only">{items.join(', ')}</span>
      <m.div aria-hidden="true" className="flex w-max" style={{ x }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <span key={i} className="block pr-[0.5em]">
            {line}
          </span>
        ))}
      </m.div>
    </div>
  )
}
