// @path: src/lib/env.ts
/**
 * Variables d'environnement du site, lues et validées en un seul endroit.
 * Liste complète et valeurs d'exemple : .env.example. Documentation : docs/ADMIN.md.
 *
 * Les variables `NEXT_PUBLIC_` sont lues au build (elles finissent dans le
 * JavaScript du navigateur) : tout changement demande un redéploiement.
 */
import { z } from 'zod'

const bool = (fallback: boolean) =>
  z
    .enum(['true', 'false', '1', '0', 'yes', 'no', ''])
    .optional()
    .transform((v) =>
      v === undefined || v === '' ? fallback : ['true', '1', 'yes'].includes(v),
    )

const int = (fallback: number) =>
  z
    .string()
    .optional()
    .transform((v) => {
      const n = Number(v)
      return v && Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback
    })

/** Liste d'adresses séparées par des virgules. */
const emails = z
  .string()
  .optional()
  .transform((v) =>
    (v ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  )
  .pipe(z.array(z.email()))

const opt = z
  .string()
  .optional()
  .transform((v) => v?.trim() || undefined)

const ServerEnvSchema = z.object({
  // Hébergement (posées par Vercel)
  VERCEL_ENV: z.enum(['production', 'preview', 'development']).optional(),
  NODE_ENV: z.string().optional(),

  // Référencement
  /** auto : indexé seulement en production (pas sur les previews Vercel). */
  SITE_INDEXING: z.enum(['auto', 'true', 'false']).optional().default('auto'),
  /** Autorise les robots des assistants IA dans robots.txt. */
  ALLOW_AI_BOTS: bool(true),

  // Formulaire de contact (Resend)
  RESEND_API_KEY: opt,
  /** Point d'accès de l'API (tests ou proxy). */
  RESEND_API_URL: z.url().optional().default('https://api.resend.com'),
  CONTACT_TO_EMAIL: emails,
  CONTACT_CC_EMAIL: emails,
  CONTACT_BCC_EMAIL: emails,
  CONTACT_FROM_EMAIL: opt,
  CONTACT_FROM_NAME: opt,
  CONTACT_SUBJECT_PREFIX: z.string().optional().default('[Site]'),
  CONTACT_AUTOREPLY: bool(true),
  CONTACT_FALLBACK_MAILTO: bool(true),
  CONTACT_MIN_FILL_MS: int(2000),
  CONTACT_RATE_LIMIT_PER_HOUR: int(5),
})

export type ServerEnv = z.infer<typeof ServerEnvSchema>

let cached: ServerEnv | undefined

/** Variables serveur validées. Une valeur invalide est signalée puis ignorée. */
export function serverEnv(): ServerEnv {
  if (cached) return cached
  const parsed = ServerEnvSchema.safeParse(process.env)
  if (parsed.success) {
    cached = parsed.data
  } else {
    const bad = new Set(parsed.error.issues.map((i) => String(i.path[0])))
    console.warn(
      `Variables d'environnement invalides, valeurs par défaut utilisées : ${[...bad].join(', ')}`,
    )
    const clean = Object.fromEntries(
      Object.entries(process.env).filter(([k]) => !bad.has(k)),
    )
    cached = ServerEnvSchema.parse(clean)
  }
  return cached
}

/** Le site doit-il être indexé par les moteurs ? */
export function isIndexable(env = serverEnv()) {
  if (env.SITE_INDEXING !== 'auto') return env.SITE_INDEXING === 'true'
  if (env.VERCEL_ENV) return env.VERCEL_ENV === 'production'
  return env.NODE_ENV === 'production'
}

/** Expéditeur des e-mails, au format « Nom <adresse> ». */
export function contactFrom(env = serverEnv()) {
  const address = env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev'
  if (address.includes('<')) return address
  return `${env.CONTACT_FROM_NAME || 'Jay Doesitall'} <${address}>`
}
