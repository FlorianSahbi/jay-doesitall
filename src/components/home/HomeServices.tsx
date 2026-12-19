// @path: src/components/home/HomeServices.tsx
import { Link } from '@/i18n/navigation'
import ServiceCard from '@/components/shared/ServiceCard'
import {
  Reveal,
  Stagger,
  StaggerItem,
  VelocityMarquee,
} from '@/components/motion'
import type { HomePageContent } from '@/content/schemas/home'
import type { ServiceCardData } from '@/content/schemas/services'

type HomeServicesProps = {
  data: HomePageContent['services']
  cards: ServiceCardData[]
  marquee?: string[]
}

export default function HomeServices({
  data,
  cards,
  marquee = [],
}: HomeServicesProps) {
  return (
    <section className="grid-layout col-span-full bg-black pb-20 text-white lg:pb-32">
      {marquee.length > 0 && (
        <VelocityMarquee
          items={marquee}
          className="font-display text-yellow/90 col-span-full pt-24 pb-12 text-[56px] leading-none font-bold uppercase md:text-[96px] lg:pt-32 lg:pb-16 lg:text-[140px]"
        />
      )}

      <div
        className={`col-span-4 col-start-2 md:col-span-12 md:col-start-2 lg:col-span-10 lg:col-start-3 ${marquee.length ? '' : 'pt-20 lg:pt-32'}`}
      >
        <Reveal>
          <h2 className="text-title-2 md:text-title-1 lg:text-display-s text-center">
            {data.title}
          </h2>
        </Reveal>

        <Stagger className="mt-8 mb-10 grid grid-cols-1 gap-y-6 md:grid-cols-2 md:gap-8">
          {cards.map((c) => (
            <StaggerItem key={c.href}>
              <ServiceCard
                className="aspect-[311/420] md:aspect-[304/420] lg:aspect-[515/420]"
                href={c.href}
                title={c.title}
                cover={c.cover}
                ctaLabel={c.ctaLabel}
              />
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="text-center" delay={0.1}>
          <Link
            href={data.ctaHref}
            className="btn-yellow-outline text-white uppercase"
          >
            {data.ctaLabel}
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
