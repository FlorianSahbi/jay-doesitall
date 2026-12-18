// @path: src/components/home/HomeWhyMe.tsx
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import {
  Magnetic,
  NumberTicker,
  ParallaxMedia,
  Reveal,
  Stagger,
  StaggerItem,
} from '@/components/motion'
import type { HomeWhyMeContent } from '@/content/schemas/home'

type HomeWhyMeProps = { data: HomeWhyMeContent }

export default function HomeWhyMe({ data }: HomeWhyMeProps) {
  return (
    <section className="relative col-span-full overflow-hidden bg-white py-20 md:bg-transparent lg:aspect-video">
      <ParallaxMedia strength={8} className="hidden md:block">
        <Image
          src={data.backgroundImage}
          alt={data.backgroundAlt}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </ParallaxMedia>

      <div className="relative z-10 flex h-full items-end justify-center">
        <div className="grid-layout w-full text-white">
          <Reveal className="col-span-4 col-start-2 md:col-span-12 md:col-start-2">
            <h2 className="text-title-2 lg:text-display-s text-center text-black md:text-white">
              {data.title}
            </h2>
          </Reveal>

          <div className="col-span-4 col-start-2 md:col-span-12 md:col-start-2">
            <Stagger
              stagger={0.1}
              className="mx-auto mt-8 mb-10 grid max-w-80 grid-cols-1 gap-6 md:max-w-2xl md:grid-cols-2 lg:max-w-5xl lg:grid-cols-4"
            >
              {data.items.map((item, i) => (
                <StaggerItem key={item.num}>
                  <div className="border-light-grey hover:border-yellow aspect-[312/175] h-full rounded-3xl border bg-white p-8 text-black transition-[transform,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 md:aspect-[312/204] lg:aspect-square">
                    <NumberTicker
                      value={item.num}
                      delay={0.2 + i * 0.1}
                      className="text-title-1 text-yellow"
                    />
                    <h3 className="text-title-3 mt-4 mb-1">{item.title}</h3>
                    <p className="text-body-s-reg">{item.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <Reveal className="col-span-4 col-start-2 justify-self-center md:col-span-12 md:col-start-2">
            <Magnetic>
              <Link href="/contact" className="btn-yellow-fill">
                {data.ctaLabel}
              </Link>
            </Magnetic>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
