// @path: src/components/home/HomeTestimonials.tsx
import { Reveal } from '@/components/motion'
import TestimonialsSlider from '@/components/home/TestimonialsSlider'
import type { HomeTestimonialsContent } from '@/content/schemas/home'

type HomeTestimonialsProps = {
  data: HomeTestimonialsContent
  previousLabel: string
  nextLabel: string
}

/** Témoignages en slider : défilement lent, glisser à la souris ou au doigt. */
export default function HomeTestimonials({
  data,
  previousLabel,
  nextLabel,
}: HomeTestimonialsProps) {
  return (
    <section className="grid-layout col-span-full overflow-hidden bg-white lg:py-20">
      <div className="bg-yellow col-span-full py-10 md:py-20 lg:col-span-12 lg:col-start-2 lg:rounded-2xl">
        <Reveal>
          <h2 className="text-title-2 md:text-title-1 lg:text-display-s mb-8 text-center md:mb-12">
            {data.title}
          </h2>
        </Reveal>

        <TestimonialsSlider
          items={data.items}
          label={data.title}
          previousLabel={previousLabel}
          nextLabel={nextLabel}
        />
      </div>
    </section>
  )
}
