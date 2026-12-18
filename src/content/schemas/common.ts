// @path: src/content/schemas/common.ts
import { z } from 'zod'

export const ImageSrc = z.string().min(1)
export const Text = z.string().min(1)

export const HeroCoverSchema = z
  .object({ desktop: ImageSrc, mobile: z.string().nullish() })
  .transform((c) => ({ desktop: c.desktop, mobile: c.mobile || c.desktop }))

export const SeoSchema = z.object({
  title: z.string().default(''),
  description: z.string().default(''),
})

export type HeroCover = z.infer<typeof HeroCoverSchema>
export type Seo = z.infer<typeof SeoSchema>
