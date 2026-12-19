// @path: next.config.ts
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const config: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 80],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // Le contenu est lu sur disque (src/content) : on l'embarque dans les fonctions serveur.
  outputFileTracingIncludes: {
    '/**': ['./src/content/**/*.json'],
  },
  async headers() {
    return [
      {
        source: '/seed/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      {
        // Les pages existent aussi en Markdown (Accept: text/markdown) : les caches doivent le savoir.
        source: '/((?!api|_next|seed|keystatic).*)',
        headers: [{ key: 'Vary', value: 'Accept' }],
      },
    ]
  },
}

export default withNextIntl(config)
