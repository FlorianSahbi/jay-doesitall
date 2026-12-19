import { describe, expect, it } from 'vitest'
import { prefersMarkdown } from '@/lib/negotiation'

describe('prefersMarkdown', () => {
  it.each([
    ['text/markdown', true],
    ['text/markdown, text/html;q=0.9', true],
    ['text/markdown;q=0.9, text/html;q=0.5', true],
    ['text/markdown, */*;q=0.1', true],
    ['text/html, text/markdown', false],
    ['text/markdown, text/html', true],
    ['text/html;q=0.5, text/markdown;q=0.4', false],
    ['text/markdown;q=0', false],
    [
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      false,
    ],
    ['*/*', false],
    ['text/*', false],
    ['', false],
    [null, false],
  ])('%s -> %s', (accept, expected) => {
    expect(prefersMarkdown(accept)).toBe(expected)
  })
})
