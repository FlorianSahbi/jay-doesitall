// @path: src/content/schemas/services.ts
import { z } from 'zod'
import { HeroCoverSchema, ImageSrc, SeoSchema, Text } from './common'

export const ServicesIndexContentSchema = z.object({
  hero: z.object({ cover: HeroCoverSchema, alt: z.string().optional() }),
  kicker: Text,
  title: Text,
  /** Paragraphes séparés par une ligne vide. */
  intro: Text,
  compare: z
    .object({
      title: z.string().default(''),
      formula: Text.default('Formule'),
      price: Text.default('Prix'),
      commitment: Text.default('Engagement'),
      followUp: Text.default('Suivi'),
      contact: Text.default('Contact'),
      seats: Text.default('Places'),
    })
    .prefault({}),
  /** Questions fréquentes, affichées sous le tableau comparatif (FAQPage en JSON-LD). */
  faq: z
    .object({
      title: z.string().default(''),
      items: z.array(z.object({ question: Text, answer: Text })).default([]),
    })
    .prefault({}),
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
  /** Ligne courte sous le titre (ex. « Sans engagement », « 10 places »). */
  tagline: z.string().default(''),
  /** Avantages en plus des points inclus. */
  extras: z.array(z.string()).default([]),
  /** Conditions (engagement, tarif). */
  note: z.string().default(''),
  /** Conseil mis en valeur (ex. orienter vers une autre formule). */
  tip: z.string().default(''),
  ctaLabel: z.string().default(''),
  /** Date limite d'inscription (AAAA-MM-JJ). Passée, le bouton est remplacé. */
  availableUntil: z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/)
    .default(''),
  /** Formule masquée du site sans être supprimée. */
  hidden: z.boolean().default(false),
  /** Valeurs du tableau comparatif. */
  compare: z
    .object({
      commitment: z.string().default(''),
      followUp: z.string().default(''),
      contact: z.string().default(''),
      seats: z.string().default(''),
    })
    .prefault({}),
})

export const ServiceContentSchema = z.object({
  slug: Text,
  title: Text,
  order: z.number().default(100),
  showOnHome: z.boolean().default(true),
  /** Décoché : la prestation disparaît du site, son adresse renvoie vers la page Prestations. */
  published: z.boolean().default(true),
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
