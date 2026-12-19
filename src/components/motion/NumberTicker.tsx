// @path: src/components/motion/NumberTicker.tsx
'use client'

import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/**
 * Compteur qui défile jusqu'à sa valeur à l'entrée dans l'écran.
 * Inspiré de « Number Ticker » (Magic UI, catalogue 21st.dev).
 * Les valeurs non numériques sont affichées telles quelles.
 */
export default function NumberTicker({
  value,
  className = '',
  delay = 0,
}: {
  value: string
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const target = Number(value)
  const pad = value.length

  useEffect(() => {
    if (!inView || reduce || Number.isNaN(target) || !ref.current) return
    const el = ref.current
    const controls = animate(0, target, {
      duration: 1.2,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = String(Math.round(v)).padStart(pad, '0')
      },
    })
    return () => controls.stop()
  }, [inView, reduce, target, pad, delay])

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {value}
    </span>
  )
}
