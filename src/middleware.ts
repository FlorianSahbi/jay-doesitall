// @path: src/middleware.ts
import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

export default createMiddleware(routing)

export const config = {
  matcher: '/((?!api|keystatic|trpc|_next|_vercel|icon|apple-icon|.*\\..*).*)',
}
