// @path: src/components/motion/ScrollProgress.tsx
'use client'

import { m, useScroll, useSpring } from 'framer-motion'

/** Fine barre jaune en haut de page qui suit la progression de lecture. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  })
  return (
    <m.div
      aria-hidden="true"
      className="bg-yellow fixed inset-x-0 top-0 z-[1100] h-[3px] origin-left"
      style={{ scaleX }}
    />
  )
}
