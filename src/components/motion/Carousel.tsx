// @path: src/components/motion/Carousel.tsx
'use client'

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

type Props = {
  children: ReactNode
  previousLabel: string
  nextLabel: string
  /** Largeur d'une carte (classes Tailwind). */
  itemClassName?: string
  className?: string
}

/**
 * Slider horizontal natif (scroll-snap) : glisser au doigt, glisser à la souris,
 * boutons précédent / suivant et flèches du clavier.
 */
export default function Carousel({
  children,
  previousLabel,
  nextLabel,
  itemClassName = 'w-[80%] md:w-[46%] lg:w-[42%]',
  className = '',
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    })
  }, [])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update])

  const step = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const card = el.firstElementChild as HTMLElement | null
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    el.scrollBy({
      left: dir * ((card?.offsetWidth ?? el.clientWidth) + gap),
      behavior: 'smooth',
    })
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    const el = ref.current
    if (!d || !el) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 4 && !d.moved) {
      d.moved = true
      el.style.scrollSnapType = 'none'
      el.style.cursor = 'grabbing'
    }
    if (d.moved) el.scrollLeft = d.left - dx
  }
  const endDrag = () => {
    const el = ref.current
    if (!el || !drag.current) return
    const moved = drag.current.moved
    el.style.cursor = ''
    // Laisse le temps à la position de se fixer avant de réactiver l'aimantation.
    requestAnimationFrame(() => {
      el.style.scrollSnapType = ''
    })
    if (moved) {
      // Un glisser ne doit pas ouvrir la carte sous le curseur.
      el.addEventListener('click', (ev) => ev.preventDefault(), {
        capture: true,
        once: true,
      })
    }
    drag.current = null
  }

  const btn =
    'flex h-11 w-11 items-center justify-center rounded-full border border-black transition-[background-color,color,opacity] duration-500 hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-30'

  return (
    <div className={className}>
      <div
        ref={ref}
        onScroll={update}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 select-none md:cursor-grab lg:gap-6"
      >
        {Children.map(children, (child) => (
          <div className={`shrink-0 snap-start ${itemClassName}`}>{child}</div>
        ))}
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          className={btn}
          onClick={() => step(-1)}
          disabled={edges.start}
          aria-label={previousLabel}
        >
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => step(1)}
          disabled={edges.end}
          aria-label={nextLabel}
        >
          <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
