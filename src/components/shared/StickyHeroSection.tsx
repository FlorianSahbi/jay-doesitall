// @path: src/components/shared/StickyHeroSection.tsx
import type { ReactNode } from 'react'
import CoverImage from './CoverImage'
import SplitText from '@/components/motion/SplitText'

type StickyHeroSectionProps = {
  coverDesktop: string
  coverMobile: string
  alt?: string
  topOverlapClass?: string
  kicker: string
  title: string
  intro: ReactNode
  children?: ReactNode
  overlay?: boolean
}

/**
 * Visuel collé en haut de l'écran, recouvert au scroll par une carte blanche.
 * Arrivée : dézoom du visuel, la carte monte (sans fondu, pour rester visible dès le premier rendu)
 * et le titre se révèle lettre par lettre.
 */
export default function StickyHeroSection({
  coverDesktop,
  coverMobile,
  alt = '',
  topOverlapClass = '-mt-[35vh]',
  kicker,
  title,
  intro,
  children,
  overlay = false,
}: StickyHeroSectionProps) {
  return (
    <section className="lg:grid-layout col-span-full">
      <div className="sticky top-0 h-screen overflow-hidden lg:col-span-full">
        <div className="animate-ken-burns relative h-full">
          <CoverImage
            desktop={coverDesktop}
            mobile={coverMobile}
            alt={alt}
            priority
          />
          {overlay && <div className="absolute inset-0 bg-black/40" />}
        </div>
      </div>

      <div
        className={`relative z-10 lg:col-span-10 lg:col-start-5 ${topOverlapClass}`}
      >
        <div
          className="animate-rise rounded-t-2xl bg-white px-8 pt-8 pb-16 text-black md:px-16 md:pt-16 md:pb-20 lg:px-20"
          style={{ ['--d' as string]: '150ms' }}
        >
          <p className="text-caption text-yellow mb-2">{kicker}</p>
          <SplitText
            as="h1"
            text={title}
            className="text-title-1 lg:text-display-s mb-8 block"
            delay={450}
            step={18}
          />
          <div className="text-body-l-reg mb-6">{intro}</div>
          {children}
        </div>
      </div>
    </section>
  )
}
