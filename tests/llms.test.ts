import { describe, expect, it } from 'vitest'
import { buildLlmsFullTxt, buildLlmsTxt } from '@/lib/llms'

describe('llms.txt', () => {
  it('follows the llmstxt.org structure', async () => {
    const txt = await buildLlmsTxt()
    const lines = txt.split('\n')
    expect(lines[0]).toBe('# Jay Doesitall')
    expect(lines[2].startsWith('> ')).toBe(true)
    // Aucun titre de niveau 3+ ; seules les sections H2 portent des listes de liens.
    expect(txt).not.toMatch(/^#{3,} /m)
  })

  it('tells agents when to use the site', async () => {
    const txt = await buildLlmsTxt()
    const section = txt.split('## When to use')[1]?.split('\n## ')[0] ?? ''
    expect(section).toMatch(
      /\[Prépa Marathon de Paris\]\(https:\/\/www\.jaydoesitall\.com\/fr\/services\/prepa-marathon-paris\)/,
    )
    expect(section).toMatch(/\[Comparer les formules\]/)
    expect(section).toMatch(/\[Prendre contact/)
    for (const line of section.trim().split('\n')) {
      expect(line).toMatch(/^- \[[^\]]+\]\([^)]+\) : .+/)
    }
    expect(txt).toContain('Accept: text/markdown')
  })

  it('links the privacy page', async () => {
    expect(await buildLlmsTxt()).toContain(
      'https://www.jaydoesitall.com/fr/privacy',
    )
    expect(await buildLlmsFullTxt()).toContain(
      'https://www.jaydoesitall.com/en/privacy',
    )
  })
})
