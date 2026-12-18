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
import { useRef } from 'react'

/**
 * Bandeau de texte qui défile en continu et accélère avec la vitesse du scroll
 * (le sens s'inverse quand on remonte).
 * Inspiré de « Scroll Based Velocity » (Magic UI, catalogue 21st.dev).
 */
export default function VelocityMarquee({
  items,
  baseVelocity = 3,
  className = '',
}: {
  items: string[]
  baseVelocity?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), {
    damping: 50,
    stiffness: 400,
  })
  const factor = useTransform(velocity, [0, 1000], [0, 5], { clamp: false })
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`)
  const dir = useRef(1)

  useAnimationFrame((_, delta) => {
    if (reduce) return
    let move = dir.current * baseVelocity * (delta / 1000)
    const f = factor.get()
    if (f < 0) dir.current = -1
    else if (f > 0) dir.current = 1
    move += dir.current * move * f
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
