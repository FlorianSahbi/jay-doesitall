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
  form: z.object({
    title: Text,
    serviceLabel: Text,
    undecidedLabel: Text,
    planLabel: Text,
    goalLabel: Text,
    goals: z.array(Text).default([]),
    firstNameLabel: Text,
    lastNameLabel: Text.default('Nom'),
    emailLabel: Text,
    phoneLabel: Text,
    messageLabel: Text,
    messagePlaceholder: z.string().default(''),
    optionalLabel: Text,
    submitLabel: Text,
    sendingLabel: Text,
    successTitle: Text,
    successText: Text,
    errorText: Text,
    fallbackTitle: Text.default('Presque fini !'),
    fallbackText: Text,
    privacyText: z.string().default(''),
    autoReplySubject: Text.default('Ta demande est bien reçue'),
    /** `{firstName}` est remplacé par le prénom. */
    autoReplyText: Text.default(
      'Bonjour {firstName}, merci pour ton message. Je reviens vers toi sous 48 h. Jay',
    ),
  }),
  seo: SeoSchema,
})

export type ContactPageContent = z.infer<typeof ContactPageContentSchema>
export type ContactFormContent = ContactPageContent['form']
