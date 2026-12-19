// @path: src/components/shared/PartnerCard.tsx
import Image from 'next/image'
import type { ReactNode } from 'react'
import type { AboutPartnerItem } from '@/content/schemas/about'

type PartnerCardProps = {
  imgSrc: AboutPartnerItem['imgSrc']
  alt: AboutPartnerItem['alt']
  description: ReactNode
  sizes?: string
  className?: string
  cardClassName?: string
}

export default function PartnerCard({
  imgSrc,
  alt,
  description,
  sizes = '(min-width:1440px) 36vw, (min-width:768px) 48vw, 92vw',
  className = '',
  cardClassName = '',
}: PartnerCardProps) {
  return (
    <article className={`group ${className}`}>
      <div
        className={`relative mb-8 w-full overflow-hidden rounded-2xl ${cardClassName}`}
      >
        <Image
          src={imgSrc}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
      </div>
      <div className="text-body-s-reg text-black">{description}</div>
    </article>
  )
}
