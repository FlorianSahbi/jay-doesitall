// @path: src/components/about/AboutHero.tsx
import type { AboutHeroContent } from '@/content/schemas/about'
import type { KeywordLink } from '@/content/schemas/globals'
import { linkifyKeywords } from '@/lib/linkifyKeywords'
import CoverImage from '@/components/shared/CoverImage'
import SplitText from '@/components/motion/SplitText'
import { ParallaxMedia, Reveal, ScrollTextReveal } from '@/components/motion'

type Props = { data: AboutHeroContent; keywordLinks: KeywordLink[] }

export default function AboutHero({ data, keywordLinks }: Props) {
  const overlap =
    typeof data.overlap === 'number' ? `${data.overlap}px` : data.overlap

  return (
    <section className="grid-layout relative col-span-full overflow-hidden bg-black text-white">
      <div className="absolute h-[600px] w-full md:h-full">
        <ParallaxMedia strength={6} scale={1.1} className="animate-ken-burns">
          <CoverImage
            desktop={data.cover}
            mobile={data.coverMobile}
            alt={data.title}
            priority
            className="m-auto object-top md:max-w-370"
          />
        </ParallaxMedia>
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black to-transparent" />
      </div>

      <div className="pointer-events-none col-span-full">
        <div className="relative h-[400px] max-h-[1080px] w-full md:h-[84vh] lg:h-[800px]" />
      </div>

      <div className="col-span-4 col-start-2 md:col-span-12 md:col-start-2 lg:col-span-8 lg:col-start-4 xl:col-span-4 xl:col-start-6">
        <div
          className="relative z-10 pb-20 lg:pb-32"
          style={{ marginTop: `calc(-1 * ${overlap})` }}
        >
          <p
            className="text-caption text-yellow animate-intro mb-2"
            style={{ ['--d' as string]: '300ms' }}
          >
            {data.kicker}
          </p>

          <SplitText
            as="h1"
            text={data.title}
            className="text-title-1 md:text-display-s lg:text-display-xl mb-6 block leading-tight"
            delay={450}
            step={22}
          />

          <div>
            {data.paragraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <p className="text-body-s-reg lg:text-body-l-reg mt-4 leading-relaxed">
                  {p}
                </p>
              </Reveal>
            ))}
          </div>

          <div className="mt-16 text-center lg:mt-20">
            <Reveal>
              <p className="text-caption mb-2 text-white">
                {data.credo.kicker}
              </p>
            </Reveal>

            <ScrollTextReveal
              as="h2"
              text={data.credo.title}
              dim={0.12}
              className="text-display-s lg:text-display-xl text-yellow mx-auto mb-16 text-center lg:mb-20 lg:max-w-9/12"
            />

            <Reveal>
              <p className="text-body-l-reg text-white">
                {linkifyKeywords(data.credo.text, keywordLinks)}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
