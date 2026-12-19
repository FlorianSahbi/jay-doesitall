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
