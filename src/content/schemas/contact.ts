// @path: src/content/schemas/contact.ts
import { z } from 'zod'
import { HeroCoverSchema, SeoSchema, Text } from './common'

export const ContactPageContentSchema = z.object({
  hero: z.object({ cover: HeroCoverSchema, alt: z.string().optional() }),
  kicker: Text,
  title: Text,
  /** `{email}` est remplacé par un lien mailto vers `email`. */
  intro: Text,
  email: z.string().default(''),
  cta: z.object({ label: Text, href: Text }),
  seo: SeoSchema,
})

export type ContactPageContent = z.infer<typeof ContactPageContentSchema>
