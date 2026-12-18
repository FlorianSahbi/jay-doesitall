// @path: src/components/motion/TiltCard.tsx
'use client'

import {
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { useRef, type PointerEvent, type ReactNode } from 'react'

type TiltCardProps = {
  children: ReactNode
  className?: string
  /** Inclinaison max en degrés. */
  max?: number
  /** Couleur du halo qui suit le curseur. */
  spotlight?: string
  /** Rayon du halo en px. */
  radius?: number
}

/**
 * Carte qui s'incline en 3D vers le curseur, avec un halo lumineux qui le suit.
 * Inspiré de « 3D Card Effect » (Aceternity) et « Magic Card » (Magic UI), catalogue 21st.dev.
 * Désactivé au toucher et en mode « animations réduites ».
 */
export default function TiltCard({
  children,
  className = '',
  max = 3,
  spotlight = 'rgba(255, 195, 0, 0.22)',
  radius = 360,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const mx = useMotionValue(-1000)
  const my = useMotionValue(-1000)
  const spring = { stiffness: 60, damping: 20, mass: 1.2 }
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring)
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring)
  const glow = useMotionTemplate`radial-gradient(${radius}px circle at ${mx}px ${my}px, ${spotlight}, transparent 70%)`

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
    mx.set(e.clientX - r.left)
    my.set(e.clientY - r.top)
  }
  const onLeave = () => {
    px.set(0.5)
    py.set(0.5)
    mx.set(-1000)
    my.set(-1000)
  }

  return (
    <div className="h-full [perspective:1200px]">
      <m.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={
          reduce
            ? undefined
            : { rotateX, rotateY, transformStyle: 'preserve-3d' }
        }
        className={`group/tilt relative h-full ${className}`}
      >
        {children}
        <m.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-700 ease-out group-hover/tilt:opacity-100"
          style={{ background: glow }}
        />
      </m.div>
    </div>
  )
}
