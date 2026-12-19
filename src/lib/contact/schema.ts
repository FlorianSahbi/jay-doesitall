// @path: src/lib/contact/schema.ts
import { z } from 'zod'

/** Données envoyées par le formulaire de contact. */
export const ContactRequestSchema = z.object({
  locale: z.enum(['fr', 'en']),
  service: z.string().trim().max(120).default(''),
  plan: z.string().trim().max(200).default(''),
  goal: z.string().trim().max(120).default(''),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.email().max(160),
  phone: z.string().trim().min(6).max(40),
  message: z.string().trim().max(3000).default(''),
  /** Pot de miel : rempli seulement par les robots. */
  website: z.string().max(0).default(''),
  /** Temps passé sur le formulaire, en ms (anti-robot). */
  elapsed: z.coerce.number().default(0),
})

export type ContactRequest = z.infer<typeof ContactRequestSchema>

export type ContactResult =
  | { status: 'sent' }
  | { status: 'fallback' }
  | { status: 'invalid'; fields: string[] }
  | { status: 'error' }
