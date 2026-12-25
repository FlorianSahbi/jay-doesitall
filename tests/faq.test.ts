import { describe, expect, it } from 'vitest'
import { getServicesPageContent } from '@/content/loader'
import { faqLd } from '@/lib/seo'
import { servicesSection } from '@/lib/markdown'

describe('services FAQ', () => {
  it.each(['fr', 'en'] as const)(
    'has questions with answers (%s)',
    async (l) => {
      const d = await getServicesPageContent(l)
      expect(d.faq.title).not.toBe('')
      expect(d.faq.items.length).toBeGreaterThanOrEqual(5)
      for (const i of d.faq.items) {
        expect(i.question.length).toBeGreaterThan(5)
        expect(i.answer.length).toBeGreaterThan(20)
      }
    },
  )

  it('builds a valid FAQPage entity', async () => {
    const d = await getServicesPageContent('fr')
    const [ld] = faqLd(d.faq, 'fr', '/services') as Record<string, unknown>[]
    expect(ld['@type']).toBe('FAQPage')
    const q = (ld.mainEntity as Record<string, unknown>[])[0]
    expect(q['@type']).toBe('Question')
    expect((q.acceptedAnswer as Record<string, unknown>)['@type']).toBe(
      'Answer',
    )
  })

  it('omits FAQPage when the FAQ is hidden', () => {
    expect(
      faqLd(
        { title: '', items: [{ question: 'q', answer: 'a' }] },
        'fr',
        '/services',
      ),
    ).toEqual([])
  })

  it('is part of the Markdown version of the services page', async () => {
    const md = await servicesSection('fr')
    expect(md).toContain('### Questions fréquentes')
    expect(md).toContain('**Y a-t-il un engagement ?**')
  })
})
