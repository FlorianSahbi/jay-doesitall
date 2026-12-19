// @path: src/components/globals/NavOverlay.tsx

'use client'

import { Link, usePathname } from '@/i18n/navigation'
import {
  FocusScope,
  useDialog,
  useModal,
  useOverlay,
  usePreventScroll,
} from 'react-aria'
import { m, type Variants } from 'framer-motion'
import { useRef } from 'react'
import type { NavMenuItem } from '@/content/schemas/globals'

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}
const listVariants: Variants = {
  visible: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
}
const itemVariants: Variants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.18, ease: 'easeOut' as const },
  },
}

type NavOverlayProps = {
  menu: NavMenuItem[]
  closeLabel: string
  openLabel: string
  navLabel: string
  onClose: () => void
}

export default function NavOverlay({
  menu,
  closeLabel,
  openLabel,
  navLabel,
  onClose,
}: NavOverlayProps) {
  const pathname = usePathname()
  const ref = useRef<HTMLDivElement>(null)

  usePreventScroll()
  const { overlayProps } = useOverlay(
    { isOpen: true, onClose, isDismissable: true },
    ref,
  )
  const { modalProps } = useModal()
  const { dialogProps } = useDialog({ 'aria-label': openLabel }, ref)

  return (
    <div
      id="site-menu"
      role="dialog"
      aria-modal="true"
      {...overlayProps}
      {...dialogProps}
      {...modalProps}
      ref={ref}
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      <m.div
        initial="hidden"
        animate="visible"
        variants={backdropVariants}
        className="pointer-events-auto absolute inset-0 z-0 bg-black/80 backdrop-blur-md md:backdrop-blur-lg"
        onClick={onClose}
        transition={{ duration: 0.22 }}
      />

      <FocusScope contain restoreFocus autoFocus>
        <div className="pointer-events-auto relative z-[2] flex h-full w-full items-center justify-center">
          <div className="grid-layout absolute top-0 w-full py-6">
            <button
              onClick={onClose}
              className="btn-black-fill pointer-events-auto z-[10000] col-start-5 md:col-start-13"
            >
              {closeLabel}
            </button>
          </div>

          <nav aria-label={navLabel}>
            <m.ul
              className="flex flex-col items-center gap-4 md:gap-6"
              initial="hidden"
              animate="visible"
              variants={listVariants}
            >
              {menu.map((l) => {
                const active = pathname === l.href
                return (
                  <m.li key={l.href} variants={itemVariants}>
                    <Link
                      href={l.href}
                      className={[
                        'font-heading tracking-[0.06em] uppercase',
                        'transition-colors duration-150',
                        'text-title-2 md:text-display-s',
                        active
                          ? 'text-yellow'
                          : 'text-white/60 hover:text-white',
                      ].join(' ')}
                    >
                      {l.label}
                    </Link>
                  </m.li>
                )
              })}
            </m.ul>
          </nav>
        </div>
      </FocusScope>
    </div>
  )
}
