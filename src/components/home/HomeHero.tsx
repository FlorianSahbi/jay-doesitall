// @path: src/components/home/HomeHero.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import type { HomeHeroContent } from '@/content/schemas/home'
import SplitText from '@/components/motion/SplitText'
import ScrollTextReveal from '@/components/motion/ScrollTextReveal'

type HomeHeroProps = {
  data: HomeHeroContent
  videoSources: { src: string; type: string; media?: string }[]
}

/**
 * Arrivée : la vidéo s'ouvre depuis une carte arrondie jusqu'au plein écran,
 * le titre se révèle lettre par lettre, puis sous-titre et bouton.
 * Scroll : la vidéo zoome et descend (parallax), le titre s'efface en montant,
 * la carte « À propos » remonte par-dessus et son texte s'éclaire mot à mot.
 */
export default function HomeHero({ data, videoSources }: HomeHeroProps) {
  const ref = useRef<HTMLElement | null>(null)
  const reduce = useReducedMotion()
  // La vidéo ne se charge qu'une fois la page chargée : elle ne dispute plus
  // la bande passante à l'image d'attente, qui fait le LCP.
  const [loadVideo, setLoadVideo] = useState(false)
  useEffect(() => {
    const start = () => {
      const idle =
        window.requestIdleCallback ??
        ((cb: () => void) => window.setTimeout(cb, 200))
      idle(() => setLoadVideo(true))
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [])

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const videoScale = useTransform(scrollYProgress, [0, 0.6], [1, 1.15])
  const videoY = useTransform(scrollYProgress, [0, 0.6], ['0%', '18%'])
  const titleY = useTransform(scrollYProgress, [0, 0.4], ['0%', '-40%'])
  const titleOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])
  const cardY = useTransform(
    scrollYProgress,
    [0, 0.25, 0.35, 1],
    ['140px', '0px', '-6px', '-8px'],
  )

  return (
    <section ref={ref} className="grid-layout col-span-full bg-black">
      <div className="grid-layout relative col-span-full h-screen overflow-hidden">
        <div className="animate-clip-open absolute inset-0">
          <m.div
            className="absolute inset-0"
            style={reduce ? undefined : { scale: videoScale, y: videoY }}
          >
            {/* Image d'attente servie par next/image (AVIF/WebP, préchargée) : c'est elle qui
                fait le LCP, la vidéo la recouvre dès sa première image. */}
            <Image
              src={data.backgroundImage}
              alt=""
              fill
              priority
              sizes="100vw"
              quality={75}
              className="object-cover"
            />
            {loadVideo && (
              <video
                className="absolute h-full w-full object-cover"
                preload="auto"
                autoPlay
                muted
                playsInline
                loop
                aria-hidden="true"
              >
                {videoSources.map((v) => (
                  <source
                    key={v.src}
                    src={v.src}
                    type={v.type}
                    media={v.media}
                  />
                ))}
              </video>
            )}
            <div className="absolute inset-0 bg-black/25" />
          </m.div>
        </div>

        <m.div
          style={reduce ? undefined : { y: titleY, opacity: titleOpacity }}
          className="relative z-10 col-span-4 col-start-2 flex h-full items-center justify-center text-center text-white md:col-span-12 md:col-start-2"
        >
          <div>
            {/* Le H1 porte le nom et le métier (« Jay Doesitall, coach sportif ») ; rendu identique. */}
            <h1>
              <SplitText
                text={data.title}
                className="text-display-xl md:text-home-hero-md lg:text-home-hero-lg block"
                delay={150}
                step={30}
              />
              <span
                className="text-title-4 md:text-title-2 animate-intro mb-6 block"
                style={{ ['--d' as string]: '600ms' }}
              >
                {data.subtitle}
              </span>
            </h1>
            <div
              className="animate-intro"
              style={{ ['--d' as string]: '750ms' }}
            >
              <Link href="/contact#formulaire" className="btn-yellow-fill">
                {data.ctaLabel}
              </Link>
            </div>
          </div>
        </m.div>

        <div
          aria-hidden="true"
          className="animate-intro absolute bottom-24 left-1/2 z-10 h-12 w-px -translate-x-1/2 overflow-hidden bg-white/25 md:bottom-28"
          style={{ ['--d' as string]: '1000ms' }}
        >
          <span className="animate-scroll-hint bg-yellow block h-full w-full" />
        </div>
      </div>

      <m.div
        style={{ y: cardY }}
        className="grid-layout relative z-10 col-span-full -mt-14 rounded-t-4xl bg-white pt-10 pb-20 will-change-transform md:col-span-12 md:col-start-2 md:rounded-4xl md:py-12 lg:py-20"
      >
        <p className="text-caption text-yellow col-span-4 col-start-2 mb-2">
          {data.about.kicker}
        </p>

        <ScrollTextReveal
          text={data.about.text}
          className="text-heading-s md:text-heading-m lg:text-heading-l col-span-4 col-start-2 mb-6 md:col-span-12 md:col-start-2 lg:mb-10"
        />

        <Link
          href="/about"
          className="btn-yellow-outline col-span-4 col-start-2 max-w-max text-black"
        >
          {data.about.ctaLabel}
        </Link>
      </m.div>
    </section>
  )
}
