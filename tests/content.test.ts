import { describe, expect, it } from 'vitest'
import {
  getGlobalsContent,
  getLegalPageContent,
  getPrivacyPageContent,
} from '@/content/loader'
import { personLd } from '@/lib/seo'
import { LOCALES } from '@/i18n/locales'

describe.each(LOCALES)('content (%s)', (locale) => {
  it('has a privacy page of at least 500 characters', async () => {
    const d = await getPrivacyPageContent(locale)
    const text = [
      d.intro,
      ...d.sections.flatMap((s) => [s.title, ...s.paragraphs]),
    ].join(' ')
    expect(text.length).toBeGreaterThanOrEqual(500)
    expect(text).toContain('jaydoesitall95@gmail.com')
  })

  it('gives the Person JSON-LD a description', async () => {
    const ld = personLd(await getGlobalsContent(locale), locale)
    expect(ld['@type']).toBe('Person')
    expect(typeof ld.description).toBe('string')
    expect((ld.description as string).length).toBeGreaterThan(50)
  })

  it('has a footer label for the privacy link', async () => {
    expect((await getGlobalsContent(locale)).ui.privacyLabel).toBeTruthy()
  })

  it('has a legal notice naming the publisher and the host, without placeholders', async () => {
    const d = await getLegalPageContent(locale)
    const text = d.sections.flatMap((s) => [s.title, ...s.paragraphs]).join(' ')
    expect(text).toContain('Jérémie Seck')
    expect(text).toContain('Vercel Inc.')
    expect(text).not.toMatch(/à (confirmer|valider)|TBD|TODO/i)
    expect((await getGlobalsContent(locale)).ui.legalLabel).toBeTruthy()
  })
})

describe('SEO content', () => {
  const pages = ['home', 'about', 'contact', 'services', 'privacy', 'legal']
  it.each(LOCALES)(
    'has descriptive image alts and no placeholder (%s)',
    async (l) => {
      const raw = await import('node:fs/promises').then((fs) =>
        fs.readFile(`src/content/${l}/about/data.json`, 'utf8'),
      )
      expect(raw).not.toMatch(/"alt": "(TBD|Partenaire \d|Partner \d)"/)
    },
  )
  it.each(LOCALES)('has unique titles of sensible length (%s)', async (l) => {
    const fs = await import('node:fs/promises')
    const titles = new Set<string>()
    for (const p of pages) {
      const d = JSON.parse(
        await fs.readFile(`src/content/${l}/${p}/data.json`, 'utf8'),
      )
      const t: string = d.seo?.title ?? ''
      if (!t) continue
      expect(t.length, `${l}/${p} title`).toBeLessThanOrEqual(65)
      expect(titles.has(t), `${l}/${p} duplicate title`).toBe(false)
      titles.add(t)
      const desc: string = d.seo?.description ?? ''
      if (desc)
        expect(desc.length, `${l}/${p} description`).toBeLessThanOrEqual(165)
    }
  })
})
