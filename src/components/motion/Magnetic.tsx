// @path: src/components/motion/Magnetic.tsx
'use client'

import { m, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useRef, type PointerEvent, type ReactNode } from 'react'

/**
 * Le bouton est attiré par le curseur quand il s'en approche.
 * Inspiré de « Magnetic Button » (motion-primitives, catalogue 21st.dev).
 */
export default function Magnetic({
  children,
  strength = 0.35,
  className = 'inline-block',
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  const x = useSpring(useMotionValue(0), {
    stiffness: 260,
    damping: 18,
    mass: 0.5,
  })
  const y = useSpring(useMotionValue(0), {
    stiffness: 260,
    damping: 18,
    mass: 0.5,
  })

  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <m.span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x, y }}
      className={className}
    >
      {children}
    </m.span>
  )
}
