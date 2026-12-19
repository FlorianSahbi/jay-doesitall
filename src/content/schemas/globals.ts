// @path: src/content/schemas/globals.ts
import { z } from 'zod'
import { Text } from './common'

export const SocialIconSchema = z.enum(['instagram', 'youtube', 'tiktok'])

export const NavMenuItemSchema = z.object({ href: Text, label: Text })

export const SocialLinkSchema = z.object({
  href: Text,
  label: Text,
  icon: SocialIconSchema,
})

export const GlobalsContentSchema = z.object({
  menu: z.array(NavMenuItemSchema).min(1),
  socials: z.array(SocialLinkSchema).min(1),
  followLabel: Text,
  copyright: Text,
  openLabel: Text,
  closeLabel: Text,
  navLabel: Text.default('Navigation principale'),
  brand: Text,
  identity: z.object({
    fullName: Text,
    jobTitle: Text,
    email: z.string().default(''),
    city: z.string().default(''),
    linkedin: z.string().default(''),
    image: z.string().default(''),
    /** Présentation courte (données structurées Person, llms.txt). */
    description: z.string().default(''),
  }),
  keywordLinks: z.array(z.object({ keyword: Text, href: Text })).default([]),
  ui: z.object({
    bookLabel: Text,
    backToServices: Text,
    websiteLabel: Text,
    homeLabel: Text,
    notFoundTitle: Text,
    notFoundSubtitle: Text,
    notFoundCta: Text,
    previousLabel: Text.default('Précédent'),
    nextLabel: Text.default('Suivant'),
    choosePlanLabel: Text.default('Choisir cette formule'),
    includedLabel: Text.default('Ce qui est inclus'),
    extrasLabel: Text.default('En plus'),
    detailsLabel: Text.default('Voir le détail'),
    closedLabel: Text.default('Inscriptions closes'),
    otherServicesTitle: Text.default('Les autres formules'),
    compareCurrentLabel: Text.default('Formule consultée'),
    privacyLabel: Text.default('Confidentialité'),
    legalLabel: Text.default('Mentions légales'),
  }),
})

export type GlobalsContent = z.infer<typeof GlobalsContentSchema>
export type NavMenuItem = z.infer<typeof NavMenuItemSchema>
export type SocialLink = z.infer<typeof SocialLinkSchema>
export type SocialIcon = z.infer<typeof SocialIconSchema>
export type KeywordLink = GlobalsContent['keywordLinks'][number]
