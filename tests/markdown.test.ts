import { describe, expect, it } from 'vitest'
import { resolveMarkdown } from '@/lib/markdown'

const body = async (p: string) => {
  const r = await resolveMarkdown(p)
  if (r.status === 308) throw new Error(`redirect for ${p}`)
  return r
}

describe('resolveMarkdown', () => {
  it('serves the homepage (default locale) at /', async () => {
    const r = await body('/')
    expect(r.status).toBe(200)
    expect(r.body).toMatch(/^# .+\| Jay Doesitall/)
    expect(r.body).toContain('https://www.jaydoesitall.com/llms.txt')
  })

  it.each([
    '/fr',
    '/en',
    '/fr/about',
    '/en/services',
    '/fr/contact',
    '/en/privacy',
    '/fr/legal',
    '/en/legal',
    '/fr/services/prepa-semi-paris',
    '/en/services/training',
    '/about',
  ])('serves %s', async (p) => {
    const r = await body(p)
    expect(r.status).toBe(200)
    expect(r.body.length).toBeGreaterThan(200)
  })

  it('lists prices on the services page', async () => {
    const r = await body('/fr/services')
    expect(r.body).toMatch(/120\s?€\/mois/u)
  })

  it('redirects a retired service like the HTML page', async () => {
    const r = await resolveMarkdown('/fr/services/coaching')
    expect(r).toEqual({
      status: 308,
      location: 'https://www.jaydoesitall.com/fr/services',
    })
  })

  it.each([
    '/__ora-404-probe-aq1dtit3',
    '/fr/nope',
    '/en/services/unknown',
    '/fr/about/extra',
  ])('returns a Markdown 404 for %s', async (p) => {
    const r = await body(p)
    expect(r.status).toBe(404)
    expect(r.body).toMatch(/404/)
    expect(r.body.length).toBeGreaterThan(20)
    expect(r.body).toContain('https://www.jaydoesitall.com/llms.txt')
    expect(r.body).toContain('https://www.jaydoesitall.com/sitemap.xml')
  })

  it('answers in English for an English path', async () => {
    const r = await body('/en/nope')
    expect(r.body).toContain('Page not found')
  })

  it('does not echo backticks or line breaks from the path', async () => {
    const r = await body('/x`\ny')
    expect(r.body).toContain('`/xy`')
  })
})
