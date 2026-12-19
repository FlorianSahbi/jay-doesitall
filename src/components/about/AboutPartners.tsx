// @path: src/components/about/AboutPartners.tsx
import PartnerCard from '@/components/shared/PartnerCard'
import { Parallax, Reveal } from '@/components/motion'
import type { AboutPartnersContent } from '@/content/schemas/about'
import type { KeywordLink } from '@/content/schemas/globals'
import { linkifyKeywords } from '@/lib/linkifyKeywords'

type Props = { data: AboutPartnersContent; keywordLinks: KeywordLink[] }

/** Les cartes paires et impaires défilent à des vitesses différentes (parallax décalé). */
export default function AboutPartners({ data, keywordLinks }: Props) {
  return (
    <section className="grid-layout col-span-full bg-white py-20">
      <div className="col-span-4 col-start-2 md:col-span-12 md:col-start-2 lg:col-span-8 lg:col-start-4 xl:col-span-6 xl:col-start-5">
        <Reveal>
          <h2 className="text-title-1 mb-6">{data.title}</h2>
          <p className="text-body-l-bold mb-10 text-black lg:mb-20">
            {data.intro}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-8">
          {data.items.map((p, idx) => (
            <Parallax
              key={p.alt + idx}
              offset={idx % 2 ? 50 : -20}
              className={idx % 2 === 1 ? 'mt-10 md:mt-20' : ''}
            >
              <Reveal delay={idx * 0.1}>
                <PartnerCard
                  cardClassName="aspect-[311/384]"
                  imgSrc={p.imgSrc}
                  alt={p.alt}
                  description={
                    <p>{linkifyKeywords(p.description, keywordLinks)}</p>
                  }
                />
              </Reveal>
            </Parallax>
          ))}
        </div>
      </div>
    </section>
  )
}
