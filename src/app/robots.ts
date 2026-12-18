// @path: src/app/robots.ts
import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

/**
 * Moteurs de recherche et assistants IA sont explicitement autorisés,
 * pour que le site puisse être cité par ChatGPT, Claude, Perplexity, Gemini…
 */
const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Meta-ExternalAgent',
  'MistralAI-User',
  'CCBot',
]

const PRIVATE = ['/keystatic', '/api/']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      {
        userAgent: AI_BOTS,
        allow: ['/', '/llms.txt', '/llms-full.txt'],
        disallow: PRIVATE,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
