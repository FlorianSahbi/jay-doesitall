// @path: src/app/api/markdown/[[...path]]/route.ts
// Cible interne du middleware pour `Accept: text/markdown` : ne pas appeler directement.
import { MARKDOWN_CONTENT_TYPE, resolveMarkdown } from '@/lib/markdown'

export const runtime = 'nodejs'

type Ctx = { params: Promise<{ path?: string[] }> }

const HEADERS = {
  'Content-Type': MARKDOWN_CONTENT_TYPE,
  Vary: 'Accept',
  'X-Content-Type-Options': 'nosniff',
}

export async function GET(_req: Request, { params }: Ctx) {
  const { path = [] } = await params
  const pathname = `/${path.join('/')}`
  const res = await resolveMarkdown(pathname)
  if (res.status === 308) {
    return new Response(null, {
      status: 308,
      headers: { Location: res.location, Vary: 'Accept' },
    })
  }
  return new Response(res.body, {
    status: res.status,
    headers: {
      ...HEADERS,
      'Cache-Control':
        res.status === 200
          ? 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
          : 'public, max-age=0, s-maxage=60',
    },
  })
}
