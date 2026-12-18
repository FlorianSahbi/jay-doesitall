// @path: src/components/globals/Navigation.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import NavHeader from './NavHeader'
import NavOverlay from './NavOverlay'
import { OverlayContainer } from 'react-aria'
import { useScroll, useMotionValueEvent } from 'framer-motion'
import type { NavMenuItem } from '@/content/schemas/globals'

type NavigationProps = {
  menu: NavMenuItem[]
  openLabel: string
  closeLabel: string
  navLabel: string
  brand: string
  hideOnScroll?: boolean
}

export default function Navigation({
  menu,
  openLabel,
  closeLabel,
  navLabel,
  brand,
  hideOnScroll = true,
}: NavigationProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const { scrollY } = useScroll()
  const lastY = useRef(0)
  const THRESH = 8

  useEffect(() => {
    const y = scrollY.get()
    lastY.current = y
    setScrolled(y > 0) // si on arrive sur la page déjà scrollé (ancre)
  }, [scrollY])

  useMotionValueEvent(scrollY, 'change', (y) => {
    // Fond blanc dès qu'on a un peu scrollé
    setScrolled(y > 8)

    if (!hideOnScroll || open) {
      if (hidden) setHidden(false)
      lastY.current = y
      return
    }
    if (y <= 24) setHidden(false)
    else if (y - lastY.current > THRESH) setHidden(true)
    else if (lastY.current - y > THRESH) setHidden(false)
    lastY.current = y
  })

  useEffect(() => {
    if (open) setOpen(false)
    setHidden(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return (
    <div>
      <NavHeader
        onOpen={() => setOpen(true)}
        brand={brand}
        openLabel={openLabel}
        showMenuButton={!open}
        hidden={hidden}
        scrolled={scrolled}
      />
      {open && (
        <OverlayContainer>
          <NavOverlay
            menu={menu}
            closeLabel={closeLabel}
            openLabel={openLabel}
            navLabel={navLabel}
            onClose={() => setOpen(false)}
          />
        </OverlayContainer>
      )}
    </div>
  )
}
