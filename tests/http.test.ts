import { describe, expect, it } from 'vitest'
import { NextRequest } from 'next/server'
import middleware from '@/middleware'
import { GET } from '@/app/api/markdown/[[...path]]/route'

const req = (path: string, accept: string) =>
  new NextRequest(`https://www.jaydoesitall.com${path}`, {
    headers: { accept },
  })

describe('middleware', () => {
  it('rewrites Markdown requests to the Markdown handler', () => {
    const res = middleware(req('/', 'text/markdown'))
    expect(res.headers.get('x-middleware-rewrite')).toBe(
      'https://www.jaydoesitall.com/api/markdown',
    )
    const res2 = middleware(req('/fr/services', 'text/markdown'))
    expect(res2.headers.get('x-middleware-rewrite')).toBe(
      'https://www.jaydoesitall.com/api/markdown/fr/services',
    )
  })

  it('keeps HTML routing for browsers and adds Vary: Accept', () => {
    const res = middleware(req('/', 'text/html,*/*;q=0.8'))
    expect(res.headers.get('x-middleware-rewrite')).toBeNull()
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toMatch(/\/(fr|en)$/)
    expect(res.headers.get('vary')).toMatch(/Accept/)
    const page = middleware(req('/fr', 'text/html'))
    expect(page.headers.get('vary')).toMatch(/Accept/)
  })
})

describe('Markdown handler', () => {
  const call = (path: string[]) =>
    GET(new Request('https://www.jaydoesitall.com/'), {
      params: Promise.resolve({ path }),
    })

  it('returns text/markdown with Vary: Accept', async () => {
    const res = await call([])
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
    expect(res.headers.get('vary')).toBe('Accept')
    expect((await res.text()).length).toBeGreaterThan(200)
  })

  it('returns a Markdown 404', async () => {
    const res = await call(['__ora-404-probe-aq1dtit3'])
    expect(res.status).toBe(404)
    expect(res.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
    expect(await res.text()).toContain('llms.txt')
  })

  it('redirects retired services', async () => {
    const res = await call(['en', 'services', 'running'])
    expect(res.status).toBe(308)
    expect(res.headers.get('location')).toBe(
      'https://www.jaydoesitall.com/en/services',
    )
  })
})
