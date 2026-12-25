// @path: src/components/services/Faq.tsx
import type { ServicesIndexContent } from '@/content/schemas/services'

type Props = { faq: ServicesIndexContent['faq'] }

const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)

/** Questions fréquentes en accordéon natif (<details>) : lisible sans JavaScript et par les moteurs. */
export default function Faq({ faq }: Props) {
  if (!faq.title || !faq.items.length) return null
  return (
    <section className="mt-16 md:mt-24" aria-labelledby="faq-title">
      <h2
        id="faq-title"
        className="text-title-2 md:text-title-1 mb-8 uppercase"
      >
        {faq.title}
      </h2>
      <div className="border-t-2 border-black">
        {faq.items.map((item) => (
          <details
            key={item.question}
            className="group border-b border-black/10"
          >
            <summary className="text-body-l-bold flex cursor-pointer list-none items-start justify-between gap-6 py-5 transition-colors duration-500 hover:text-black/70 [&::-webkit-details-marker]:hidden">
              <h3 className="font-[inherit]">{item.question}</h3>
              <span
                aria-hidden="true"
                className="mt-1 shrink-0 text-xl leading-none transition-transform duration-500 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="text-body-s-reg max-w-3xl space-y-3 pb-6">
              {paragraphs(item.answer).map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
