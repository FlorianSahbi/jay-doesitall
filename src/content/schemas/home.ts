// @path: src/content/schemas/home.ts
import { z } from 'zod'
import { ImageSrc, SeoSchema, Text } from './common'

export const HomePageContentSchema = z.object({
  hero: z.object({
    backgroundImage: ImageSrc,
    backgroundVideo: Text,
    imageAlt: Text,
    title: Text,
    subtitle: Text,
    ctaLabel: Text,
    about: z.object({ kicker: Text, text: Text, ctaLabel: Text }),
  }),
  /** Mots du bandeau défilant entre le hero et les prestations (vide = masqué). */
  marquee: z.array(z.string().min(1)).default([]),
  services: z.object({ title: Text, ctaLabel: Text, ctaHref: Text }),
  testimonials: z.object({
    title: Text,
    items: z
      .array(z.object({ text: Text, author: z.string().trim().min(1) }))
      .min(1),
  }),
  whyMe: z.object({
    title: Text,
    backgroundImage: ImageSrc,
    backgroundAlt: Text,
    ctaLabel: Text,
    items: z.array(z.object({ num: Text, title: Text, desc: Text })).min(1),
  }),
  seo: SeoSchema,
})

export type HomePageContent = z.infer<typeof HomePageContentSchema>
export type HomeHeroContent = HomePageContent['hero']
export type HomeTestimonialsContent = HomePageContent['testimonials']
export type HomeWhyMeContent = HomePageContent['whyMe']
