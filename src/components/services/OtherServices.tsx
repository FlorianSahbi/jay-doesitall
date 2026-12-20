// @path: src/components/services/OtherServices.tsx
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { ServiceContent } from '@/content/schemas/services'
import { isClosed } from '@/lib/availability'
import Carousel from '@/components/motion/Carousel'
import { Reveal } from '@/components/motion'

type Props = {
  services: ServiceContent[]
  title: string
  closedLabel: string
  previousLabel: string
  nextLabel: string
}

/** Encarts de fin de page : les autres prestations, pour passer de l'une à l'autre. */
export default function OtherServices({
  services,
  title,
  closedLabel,
  previousLabel,
  nextLabel,
}: Props) {
  if (!title || services.length === 0) return null
  return (
    <section className="mt-16 md:mt-24">
      <h2 className="text-title-2 md:text-title-1 mb-8 uppercase">{title}</h2>
      <Reveal>
        <Carousel previousLabel={previousLabel} nextLabel={nextLabel}>
          {services.map((s) => {
            const plan = s.plans[0]
            const closed = s.plans.every((p) => isClosed(p.availableUntil))
            return (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                draggable={false}
                className="group flex h-full flex-col overflow-hidden rounded-4xl bg-black text-white"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={s.card.cover}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 30vw, 80vw"
                    draggable={false}
                    className="object-cover transition-[scale] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-title-3 mb-2 uppercase">{s.title}</h3>
                  {(closed || plan?.tagline) && (
                    <p className="text-caption text-yellow order-first mb-2">
                      {closed ? closedLabel : plan?.tagline}
                    </p>
                  )}
                  {plan?.price && (
                    <p className="text-body-l-bold text-yellow mb-6 uppercase">
                      {plan.price}
                    </p>
                  )}
                  <span className="text-cta-l mt-auto inline-flex items-center gap-2 uppercase">
                    {s.card.ctaLabel}
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-[translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            )
          })}
        </Carousel>
      </Reveal>
    </section>
  )
}
