// @path: src/middleware.ts
import createMiddleware from 'next-intl/middleware'
import { NextResponse, type NextRequest } from 'next/server'
import { routing } from './i18n/routing'
import { prefersMarkdown } from './lib/negotiation'

const intl = createMiddleware(routing)

/**
 * - `Accept: text/markdown` : la même URL renvoie sa version Markdown (src/app/api/markdown),
 *   avec le même statut que la page HTML (200, 308 ou 404).
 * - Sinon : routage localisé de next-intl, et `Vary: Accept` pour que les caches
 *   ne servent pas une variante à la place de l'autre.
 */
export default function middleware(req: NextRequest) {
  if (
    (req.method === 'GET' || req.method === 'HEAD') &&
    prefersMarkdown(req.headers.get('accept'))
  ) {
    const url = req.nextUrl.clone()
    url.pathname = `/api/markdown${req.nextUrl.pathname === '/' ? '' : req.nextUrl.pathname}`
    return NextResponse.rewrite(url)
  }
  const res = intl(req)
  res.headers.append('Vary', 'Accept')
  return res
}

export const config = {
  matcher: '/((?!api|keystatic|trpc|_next|_vercel|icon|apple-icon|.*\\..*).*)',
}
