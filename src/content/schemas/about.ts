// @path: src/content/schemas/about.ts
import { z } from 'zod'
import { ImageSrc, SeoSchema, Text } from './common'

export const AboutPlaceSchema = z.object({
  name: Text,
  src: ImageSrc,
  sections: z
    .array(
      z.object({
        title: Text,
        subtitle: z.object({ text: Text, href: z.string().default('') }),
      }),
    )
    .min(1),
  siteUrl: z.string().default(''),
})

export const AboutPartnerItemSchema = z.object({
  imgSrc: ImageSrc,
  alt: Text,
  description: Text,
})

export const AboutPageContentSchema = z.object({
  hero: z.object({
    cover: ImageSrc,
    coverMobile: ImageSrc,
    kicker: Text,
    title: Text,
    paragraphs: z.array(Text).min(1),
    credo: z.object({ kicker: Text, title: Text, text: Text }),
    overlap: z.union([Text, z.number()]).default('12vh'),
  }),
  reasons: z.object({
    title: Text,
    items: z.array(Text).min(1),
    gallery: z.array(z.object({ src: ImageSrc, alt: Text })).min(1),
    ctaLabel: Text,
  }),
  locations: z.object({
    wrapperTitle: Text,
    places: z.array(AboutPlaceSchema).min(1),
  }),
  partners: z.object({
    title: Text,
    intro: Text,
    items: z.array(AboutPartnerItemSchema).min(1),
  }),
  seo: SeoSchema,
})

export type AboutPageContent = z.infer<typeof AboutPageContentSchema>
export type AboutHeroContent = AboutPageContent['hero']
export type AboutReasonsContent = AboutPageContent['reasons']
export type AboutLocationsContent = AboutPageContent['locations']
export type AboutPartnersContent = AboutPageContent['partners']
export type AboutPlace = z.infer<typeof AboutPlaceSchema>
export type AboutPartnerItem = z.infer<typeof AboutPartnerItemSchema>
