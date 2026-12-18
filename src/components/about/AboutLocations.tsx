// @path: src/components/about/AboutLocations.tsx
import PlaceCard from '@/components/shared/PlaceCard'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import type { AboutLocationsContent } from '@/content/schemas/about'

type Props = { data: AboutLocationsContent; websiteLabel: string }

export default function AboutLocations({ data, websiteLabel }: Props) {
  return (
    <section className="grid-layout col-span-full bg-white text-white">
      <Reveal
        y={60}
        blur={0}
        className="col-span-6 col-start-1 bg-black px-8 py-12 md:col-span-12 md:col-start-2 md:rounded-4xl md:p-20 xl:col-span-8 xl:col-start-4"
      >
        <h2 className="text-title-2 md:text-title-1 mb-10 text-center">
          {data.wrapperTitle}
        </h2>
        <Stagger className="grid grid-cols-1 gap-16 md:grid-cols-3 md:gap-4 lg:gap-8">
          {data.places.map((p) => (
            <StaggerItem key={p.name}>
              <PlaceCard
                className="aspect-[311/333] md:aspect-[202/216] lg:aspect-[352/330]"
                name={p.name}
                imgSrc={p.src}
                sections={p.sections}
                siteUrl={p.siteUrl}
                websiteLabel={websiteLabel}
              />
            </StaggerItem>
          ))}
        </Stagger>
      </Reveal>
    </section>
  )
}
