// @path: src/components/about/AboutReasons.tsx
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import Marquee from '@/components/motion/Marquee'
import { Magnetic, Reveal, Stagger, StaggerItem } from '@/components/motion'
import type { AboutReasonsContent } from '@/content/schemas/about'

type Props = { data: AboutReasonsContent }

export default function AboutReasons({ data }: Props) {
  return (
    <section className="grid-layout col-span-full overflow-hidden bg-white py-20 lg:py-32">
      <Reveal className="col-span-4 col-start-2 mb-6 md:col-span-12 md:col-start-2 lg:col-span-8 lg:col-start-4 xl:col-span-4 xl:col-start-6">
        <h2 className="text-title-2">{data.title}</h2>
      </Reveal>

      <div className="col-span-4 col-start-2 mb-10 md:col-span-12 md:col-start-2 lg:col-span-8 lg:col-start-4 lg:mb-16 xl:col-span-4 xl:col-start-6">
        <Stagger as="ul" stagger={0.1} className="space-y-6">
          {data.items.map((t, i) => (
            <StaggerItem
              as="li"
              key={i}
              className="border-yellow text-body-l-reg border-l-2 pl-4"
            >
              {t}
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <Reveal className="col-span-5 col-start-2 mb-16 md:col-span-12 md:col-start-2 lg:col-span-8 lg:col-start-4 xl:col-span-4 xl:col-start-6">
        <Magnetic>
          <Link href="/services" className="btn-yellow-fill">
            {data.ctaLabel}
          </Link>
        </Magnetic>
      </Reveal>

      <div className="col-span-full mb-10">
        <Marquee
          duration={Math.max(40, data.gallery.length * 5)}
          gap="1rem"
          className="lg:[--gap:2rem]"
        >
          {data.gallery.map((img, i) => (
            <div
              key={i}
              className="group relative aspect-[293/440] w-[78vw] flex-none overflow-hidden rounded-2xl md:w-[38vw] lg:w-[22vw]"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width:1440px) 22vw, (min-width:768px) 38vw, 78vw"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />
            </div>
          ))}
        </Marquee>
      </div>
    </section>
  )
}
