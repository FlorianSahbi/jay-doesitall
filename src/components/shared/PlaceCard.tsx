// @path: src/components/shared/PlaceCard.tsx
import Image from 'next/image'
import type { AboutPlace } from '@/content/schemas/about'

type PlaceCardProps = {
  name: AboutPlace['name']
  imgSrc: AboutPlace['src']
  sections: AboutPlace['sections']
  siteUrl?: AboutPlace['siteUrl']
  websiteLabel: string
  sizes?: string
  className?: string
}

export default function PlaceCard({
  name,
  imgSrc,
  sections,
  siteUrl,
  websiteLabel,
  className = '',
  sizes = '(min-width: 768px) 30vw, 90vw',
}: PlaceCardProps) {
  return (
    <article className={`group rounded-2xl ${className}`}>
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl">
        <Image
          src={imgSrc}
          alt={name}
          fill
          sizes={sizes}
          className="object-cover grayscale-[35%] transition-[transform,filter] duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:grayscale-0"
        />
      </div>

      <div className="mt-6 space-y-6">
        {sections.map((s, i) => (
          <div key={i}>
            <h4 className="text-title-3 uppercase">{s.title}</h4>
            {s.subtitle.href ? (
              <a
                href={s.subtitle.href}
                className="text-body-s-reg btn-link inline-block font-light text-white"
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.subtitle.text}
              </a>
            ) : (
              <p className="text-body-s-reg text-white">{s.subtitle.text}</p>
            )}
          </div>
        ))}

        {siteUrl && (
          <a
            href={siteUrl}
            className="text-caption text-yellow inline-block"
            target="_blank"
            rel="noopener noreferrer"
          >
            {websiteLabel}
          </a>
        )}
      </div>
    </article>
  )
}
