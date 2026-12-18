// @path: src/components/home/HomeTestimonials.tsx
import Marquee from '@/components/motion/Marquee'
import { Reveal } from '@/components/motion'
import type { HomeTestimonialsContent } from '@/content/schemas/home'

type HomeTestimonialsProps = { data: HomeTestimonialsContent }

function TestimonialCard({ text, author }: { text: string; author: string }) {
  return (
    <figure className="flex w-[280px] flex-none flex-col justify-between rounded-3xl bg-white p-6 text-black transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:rotate-[-1deg] md:w-[340px] xl:w-[400px]">
      <blockquote className="text-body-s-reg mb-6 text-center">
        {text}
      </blockquote>
      <figcaption className="text-caption text-center">{author}</figcaption>
    </figure>
  )
}

/** Témoignages en défilement infini, en pause au survol (CSS uniquement, sans Swiper). */
export default function HomeTestimonials({ data }: HomeTestimonialsProps) {
  const items = data.items
  return (
    <section className="grid-layout col-span-full overflow-hidden bg-white lg:py-20">
      <div className="bg-yellow col-span-full py-10 md:py-20 lg:col-span-12 lg:col-start-2 lg:rounded-2xl">
        <Reveal>
          <h2 className="text-title-2 md:text-title-1 lg:text-display-s mb-8 text-center md:mb-12">
            {data.title}
          </h2>
        </Reveal>

        <Marquee
          duration={Math.max(30, items.length * 9)}
          gap="1rem"
          className="py-2"
        >
          {items.map((t, i) => (
            <TestimonialCard key={i} text={t.text} author={t.author} />
          ))}
        </Marquee>
      </div>
    </section>
  )
}
