// @path: src/content/schemas/privacy.ts
import { z } from 'zod'
import { HeroCoverSchema, SeoSchema, Text } from './common'

export const PrivacySectionSchema = z.object({
  title: Text,
  paragraphs: z.array(Text).min(1),
})

export const PrivacyPageContentSchema = z.object({
  hero: z.object({ cover: HeroCoverSchema, alt: z.string().optional() }),
  kicker: Text,
  title: Text,
  intro: Text,
  /** Date de mise à jour affichée, au format libre (ex. « 19/12/2026 »). */
  updatedAt: z.string().default(''),
  updatedLabel: z.string().default('Dernière mise à jour'),
  sections: z.array(PrivacySectionSchema).min(1),
  seo: SeoSchema.prefault({}),
})

export type PrivacyPageContent = z.output<typeof PrivacyPageContentSchema>
