import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import sitemap from '@/app/sitemap'
import { contentLastModified } from '@/lib/lastmod'

describe('sitemap', () => {
  it('lists every page in both languages with hreflang alternates', async () => {
    const entries = await sitemap()
    const urls = entries.map((e) => e.url)
    for (const p of [
      '',
      '/services',
      '/about',
      '/contact',
      '/privacy',
      '/legal',
    ]) {
      expect(urls).toContain(`https://www.jaydoesitall.com/fr${p}`)
      expect(urls).toContain(`https://www.jaydoesitall.com/en${p}`)
    }
    expect(
      urls.filter((u) => u.includes('/services/')).length,
    ).toBeGreaterThanOrEqual(8)
    expect(new Set(urls).size).toBe(urls.length)
    for (const e of entries)
      expect(Object.keys(e.alternates?.languages ?? {})).toContain('x-default')
  })

  it('uses the real content date from git, not the build date', () => {
    const d = contentLastModified('/services/training')
    expect(d).toBeDefined()
    expect(Date.parse(d!)).toBeLessThanOrEqual(Date.now())
    expect(contentLastModified('/legal')).not.toBe(contentLastModified(''))
  })
})

describe('IndexNow', () => {
  it('serves the key file used by the script', () => {
    const src = fs.readFileSync('scripts/indexnow.mjs', 'utf8')
    const key = src.match(/const KEY = '([0-9a-f]{32})'/)?.[1]
    expect(key).toBeDefined()
    expect(fs.readFileSync(`public/${key}.txt`, 'utf8').trim()).toBe(key)
  })
})
