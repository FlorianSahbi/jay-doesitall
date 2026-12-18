// @path: src/components/shared/NotFoundHero.tsx
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import SplitText from '@/components/motion/SplitText'

type NotFoundHeroProps = {
  backgroundImage: string
  title: string
  subtitle: string
  ctaLabel: string
  ctaHref: string
}

export default function NotFoundHero({
  backgroundImage,
  title,
  subtitle,
  ctaLabel,
  ctaHref,
}: NotFoundHeroProps) {
  return (
    <section className="grid-layout col-span-full bg-black">
      <div className="grid-layout relative col-span-full h-screen overflow-hidden">
        <Image
          src={backgroundImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="animate-ken-burns object-cover opacity-70"
        />
        <div className="relative z-10 col-span-4 col-start-2 flex h-full items-center justify-center text-center text-white md:col-span-12 md:col-start-2">
          <div>
            <SplitText
              as="h1"
              text={title}
              className="text-display-xl md:text-home-hero-md lg:text-home-hero-lg block"
              step={90}
            />
            <p
              className="text-title-4 md:text-title-2 animate-intro mb-6"
              style={{ ['--d' as string]: '400ms' }}
            >
              {subtitle}
            </p>
            <Link
              href={ctaHref}
              className="btn-yellow-fill animate-intro uppercase"
              style={{ ['--d' as string]: '550ms' }}
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
