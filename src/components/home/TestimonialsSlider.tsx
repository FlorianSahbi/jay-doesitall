// @path: src/components/home/TestimonialsSlider.tsx
'use client'

import { useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react'

type Testimonial = { text: string; author: string }

type Props = {
  items: Testimonial[]
  label: string
  previousLabel: string
  nextLabel: string
}

/** Vitesse du défilement automatique, en px par seconde. */
const AUTO_SPEED = 28
/** Délai avant la reprise du défilement après une interaction, en ms. */
const RESUME_DELAY = 3000
const COPIES = [0, 1, 2]

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

/** Garde la position dans la copie du milieu pour une boucle sans fin. */
function wrapLoop(el: HTMLDivElement | null) {
  if (!el) return
  const w = el.scrollWidth / 3
  if (!w) return
  if (el.scrollLeft < w * 0.5) el.scrollLeft += w
  else if (el.scrollLeft >= w * 1.5) el.scrollLeft -= w
}

function TestimonialCard({ text, author }: Testimonial) {
  return (
    <figure className="flex w-[300px] flex-none flex-col rounded-3xl bg-white p-7 text-black md:w-[400px] md:p-9 xl:w-[460px]">
      <span
        aria-hidden="true"
        className="bg-yellow mb-6 inline-flex h-14 w-14 items-center justify-center rounded-[12px]"
      >
        <Quote className="h-7 w-7 fill-current" strokeWidth={0} />
      </span>
      <blockquote className="text-body-l-reg mb-8 leading-relaxed">
        <p>{text}</p>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3 border-t border-black/10 pt-5">
        <span
          aria-hidden="true"
          className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-full bg-black text-sm font-bold text-white"
        >
          {initials(author)}
        </span>
        <span className="text-caption font-bold uppercase">{author}</span>
      </figcaption>
    </figure>
  )
}

/**
 * Slider de témoignages en boucle : défilement automatique lent, glisser à la
 * souris (avec inertie) ou au doigt, boutons précédent et suivant.
 * Le défilement s'arrête au survol, au focus et pendant une interaction.
 */
export default function TestimonialsSlider({
  items,
  label,
  previousLabel,
  nextLabel,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [dragging, setDragging] = useState(false)
  const s = useRef({
    hover: false,
    focus: false,
    dragging: false,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    resumeAt: 0,
    smoothUntil: 0,
    acc: 0,
  })

  const wrap = () => wrapLoop(ref.current)

  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth / 3
  }, [])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (t: number) => {
      const dt = Math.min(64, t - last)
      last = t
      const el = ref.current
      const st = s.current
      if (el && !st.dragging && t > st.smoothUntil) {
        if (Math.abs(st.velocity) > 0.02) {
          // Inertie après un glisser à la souris
          el.scrollLeft -= st.velocity * dt
          st.velocity *= Math.pow(0.94, dt / 16)
          wrapLoop(el)
        } else if (!reduce && !st.hover && !st.focus && t > st.resumeAt) {
          st.acc += (AUTO_SPEED * dt) / 1000
          const step = Math.trunc(st.acc)
          if (step) {
            el.scrollLeft += step
            st.acc -= step
            wrapLoop(el)
          }
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduce])

  const pauseFor = (ms = RESUME_DELAY) => {
    s.current.resumeAt = performance.now() + ms
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const st = s.current
    st.dragging = true
    st.velocity = 0
    st.lastX = e.clientX
    st.lastT = performance.now()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current
    const el = ref.current
    if (!st.dragging || !el) return
    const now = performance.now()
    const dx = e.clientX - st.lastX
    const dt = Math.max(1, now - st.lastT)
    el.scrollLeft -= dx
    st.velocity = st.velocity * 0.6 + (dx / dt) * 0.4
    st.lastX = e.clientX
    st.lastT = now
    wrap()
  }

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current
    if (!st.dragging) return
    st.dragging = false
    if (performance.now() - st.lastT > 80) st.velocity = 0
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    pauseFor()
    setDragging(false)
  }

  const go = (dir: 1 | -1) => {
    const el = ref.current
    const card = el?.querySelector('figure')
    if (!el || !card) return
    wrap()
    const step = card.getBoundingClientRect().width + 16
    s.current.velocity = 0
    s.current.smoothUntil = performance.now() + 700
    pauseFor(RESUME_DELAY + 700)
    el.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <div>
      <div
        ref={ref}
        role="region"
        aria-roledescription="carrousel"
        aria-label={label}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onMouseEnter={() => (s.current.hover = true)}
        onMouseLeave={() => (s.current.hover = false)}
        onFocus={() => (s.current.focus = true)}
        onBlur={() => (s.current.focus = false)}
        onTouchStart={() => pauseFor(60_000)}
        onTouchEnd={() => pauseFor()}
        onScroll={() => {
          if (!s.current.dragging && performance.now() > s.current.smoothUntil)
            wrap()
        }}
        className={`no-scrollbar flex gap-4 overflow-x-auto [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black ${
          dragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        }`}
      >
        {COPIES.map((copy) =>
          items.map((t, i) => (
            <div
              key={`${copy}-${i}`}
              className="flex flex-none"
              aria-hidden={copy !== 1 || undefined}
              inert={copy !== 1 || undefined}
            >
              <TestimonialCard text={t.text} author={t.author} />
            </div>
          )),
        )}
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={previousLabel}
          className="inline-flex h-12 w-12 items-center justify-center rounded-[12px] bg-black text-white transition-opacity duration-500 ease-out hover:opacity-80"
        >
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={nextLabel}
          className="inline-flex h-12 w-12 items-center justify-center rounded-[12px] bg-black text-white transition-opacity duration-500 ease-out hover:opacity-80"
        >
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
