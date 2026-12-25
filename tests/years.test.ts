import { describe, expect, it } from 'vitest'
import { parisYear, resolveYears, resolveYearsDeep } from '@/lib/years'
import { getAboutPageContent } from '@/content/loader'

const at = (iso: string) => new Date(iso)

describe('resolveYears', () => {
  it('keeps the anchor value before and during the anchor year', () => {
    expect(
      resolveYears('depuis {{5@2027}} ans', at('2026-12-26T12:00:00Z')),
    ).toBe('depuis 5 ans')
    expect(
      resolveYears('depuis {{5@2027}} ans', at('2027-06-01T12:00:00Z')),
    ).toBe('depuis 5 ans')
  })
  it('adds one every January 1st, Paris time', () => {
    expect(resolveYears('{{3@2027}}', at('2027-12-31T22:59:00Z'))).toBe('3')
    expect(resolveYears('{{3@2027}}', at('2027-12-31T23:00:00Z'))).toBe('4')
    expect(
      resolveYears('{{5@2027}} / {{3@2027}}', at('2030-03-01T12:00:00Z')),
    ).toBe('8 / 6')
  })
  it('tolerates spaces and leaves other text untouched', () => {
    expect(
      resolveYears('{{ 5 @ 2027 }} {x} {{abc}}', at('2027-01-02T00:00:00Z')),
    ).toBe('5 {x} {{abc}}')
  })
  it('resolves nested JSON', () => {
    expect(
      resolveYearsDeep({ a: ['{{1@2027}}'], b: 2 }, at('2028-02-01T00:00:00Z')),
    ).toEqual({ a: ['2'], b: 2 })
  })
  it('uses the Paris calendar year', () => {
    expect(parisYear(at('2026-12-31T23:30:00Z'))).toBe(2027)
  })
})

describe('about content', () => {
  it.each(['fr', 'en'] as const)(
    'shows On durations without raw tokens (%s)',
    async (l) => {
      const text = JSON.stringify(await getAboutPageContent(l))
      expect(text).not.toMatch(/\{\{/)
      expect(text).toMatch(
        l === 'fr'
          ? /ambassadeur On depuis \d+ ans/
          : /On ambassador for \d+ years/,
      )
    },
  )
})

describe('durations in content', () => {
  it('resolves BPJEPS, On and Powerbar durations (fr)', async () => {
    const { getGlobalsContent, getServicesPageContent } = await import(
      '@/content/loader'
    )
    const all = JSON.stringify([
      await getGlobalsContent('fr'),
      await getServicesPageContent('fr'),
      await getAboutPageContent('fr'),
    ])
    expect(all).not.toMatch(/\{\{/)
    expect(all).toMatch(/BPJEPS depuis \d+ ans/)
    expect(all).toMatch(/soutient depuis \d+ ans/)
    expect(all).toContain('head coach du On Run Club Paris')
    expect(all).not.toContain('head coach On ')
  })
})
