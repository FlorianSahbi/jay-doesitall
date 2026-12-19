// @path: src/components/shared/ServiceCard.tsx
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import TiltCard from '@/components/motion/TiltCard'
import type { ServiceCardData } from '@/content/schemas/services'

type ServiceCardProps = Omit<ServiceCardData, 'slug'> & {
  className?: string
  sizes?: string
  /** Niveau du titre : h2 sous un H1 de page, h3 sous un H2 de section. */
  headingLevel?: 'h2' | 'h3'
}

/** Carte prestation : inclinaison 3D + halo au survol, zoom lent de l'image, flèche qui glisse. */
export default function ServiceCard({
  href,
  title,
  cover,
  ctaLabel,
  sizes = '(min-width: 768px) 50vw, 100vw',
  className = '',
  headingLevel: Heading = 'h3',
}: ServiceCardProps) {
  return (
    <TiltCard className="rounded-4xl">
      <Link
        href={href}
        className={`group relative block h-full w-full overflow-hidden rounded-4xl ${className}`}
      >
        <Image
          src={cover}
          alt=""
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-70 transition-opacity duration-700 group-hover:opacity-100"
        />
        <div className="absolute inset-0 flex [transform:translateZ(24px)] flex-col items-center justify-end p-6 pb-10 lg:pb-12">
          <Heading className="text-title-2 md:text-title-1 mb-4 text-center text-white uppercase transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
            {title}
          </Heading>
          <span className="btn-yellow-fill gap-2 uppercase">
            {ctaLabel}
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
            />
          </span>
        </div>
      </Link>
    </TiltCard>
  )
}
