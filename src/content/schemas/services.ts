// @path: src/content/schemas/services.ts
import { z } from 'zod'
import { HeroCoverSchema, ImageSrc, SeoSchema, Text } from './common'

export const ServicesIndexContentSchema = z.object({
  hero: z.object({ cover: HeroCoverSchema, alt: z.string().optional() }),
  kicker: Text,
  title: Text,
  intro: Text,
  seo: SeoSchema,
})

export const PriceUnitSchema = z.enum(['once', 'month', 'hour', 'session'])

export const ServicePlanSchema = z.object({
  type: z.string().default(''),
  title: Text,
  features: z.array(z.string()).default([]),
  /** Libellé affiché tel quel (ex. « 110€/mois »). */
  price: z.string().default(''),
  /** Montant numérique, utilisé pour les données structurées (Google, LLM). */
  priceAmount: z.number().nullish(),
  priceUnit: PriceUnitSchema.default('once'),
  highlighted: z.boolean().default(false),
})

export const ServiceContentSchema = z.object({
  slug: Text,
  title: Text,
  order: z.number().default(100),
  showOnHome: z.boolean().default(true),
  kicker: Text,
  description: Text,
  card: z.object({
    title: z.string().default(''),
    cover: ImageSrc,
    ctaLabel: Text,
  }),
  hero: z.object({ cover: HeroCoverSchema }),
  plans: z.array(ServicePlanSchema).min(1),
  ctaLabel: z.string().default(''),
  seo: SeoSchema,
})

export type ServicesIndexContent = z.infer<typeof ServicesIndexContentSchema>
export type ServiceContent = z.infer<typeof ServiceContentSchema>
export type ServicePlan = z.infer<typeof ServicePlanSchema>
export type PriceUnit = z.infer<typeof PriceUnitSchema>

/** Carte de prestation, telle qu'affichée sur l'accueil et la page Prestations. */
export type ServiceCardData = {
  slug: string
  href: string
  title: string
  cover: string
  ctaLabel: string
}
