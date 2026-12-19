// @path: src/components/motion/ScrollTextReveal.tsx
'use client'

import { m, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef, type ElementType } from 'react'

type Props = {
  text: string
  as?: ElementType
  className?: string
  /** Opacité des mots pas encore « lus ». */
  dim?: number
}

function Word({
  children,
  progress,
  range,
  dim,
}: {
  children: string
  progress: MotionValue<number>
  range: [number, number]
  dim: number
}) {
  const opacity = useTransform(progress, range, [dim, 1])
  return (
    <m.span style={{ opacity }} className="inline">
      {children}{' '}
    </m.span>
  )
}

/**
 * Le paragraphe s'éclaire mot à mot au fil du scroll.
 * Inspiré de « Text Reveal » (Magic UI, catalogue 21st.dev).
 */
export default function ScrollTextReveal({
  text,
  as: Tag = 'p',
  className = '',
  dim = 0.18,
}: Props) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.55'],
  })
  const words = text.split(/\s+/)
  return (
    <Tag ref={ref} className={className}>
      {words.map((w, i) => (
        <Word
          key={i}
          progress={scrollYProgress}
          range={[i / words.length, (i + 1) / words.length]}
          dim={dim}
        >
          {w}
        </Word>
      ))}
    </Tag>
  )
}
