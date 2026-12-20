// @path: src/components/services/FormulaCard.tsx
import { ArrowRight, Plus } from 'lucide-react'
import FeatureLine from '@/components/shared/FeatureLine'
import { Link } from '@/i18n/navigation'
import type { ServicePlan } from '@/content/schemas/services'
import { isClosed } from '@/lib/availability'

type Labels = {
  included: string
  extras: string
  details: string
  closed: string
  cta: string
}

type FormulaCardProps = {
  plan: ServicePlan
  description?: string
  /** Lien du bouton (formulaire de contact pré-rempli). */
  href: string
  /** Lien vers la page de la prestation. */
  detailsHref?: string
  labels: Labels
  headingLevel?: 'h2' | 'h3'
}

/**
 * Formule complète : accroche, prix, description, ce qui est inclus,
 * avantages en plus, conditions, conseil et bouton vers le formulaire.
 */
export default function FormulaCard({
  plan: p,
  description,
  href,
  detailsHref,
  labels,
  headingLevel: Heading = 'h2',
}: FormulaCardProps) {
  const closed = isClosed(p.availableUntil)
  return (
    <article
      className={`flex h-full flex-col rounded-4xl bg-black p-8 text-white md:p-10 ${
        p.highlighted ? 'border-beam' : ''
      }`}
    >
      {/* Titre d'abord dans le DOM (lecteurs d'écran, agents) ; l'accroche reste affichée au-dessus. */}
      <Heading className="text-title-2 mb-3 uppercase">{p.title}</Heading>
      {p.tagline && (
        <p className="text-caption text-yellow order-first mb-3">{p.tagline}</p>
      )}
      {p.price && (
        <p className="text-title-3 text-yellow mb-6 uppercase">{p.price}</p>
      )}
      {description && <p className="text-body-l-reg mb-8">{description}</p>}

      {p.features.length > 0 && (
        <>
          <p className="text-caption mb-4">{labels.included}</p>
          <ul className="mb-6 space-y-4">
            {p.features.map((f) => (
              <FeatureLine key={f}>{f}</FeatureLine>
            ))}
          </ul>
        </>
      )}

      {p.extras.length > 0 && (
        <ul className="mb-6 space-y-3">
          {p.extras.map((e) => (
            <li
              key={e}
              className="text-body-s-reg flex items-start gap-3 rounded-[12px] bg-white/10 p-3"
            >
              <Plus
                aria-hidden="true"
                className="text-yellow mt-0.5 h-4 w-4 flex-none"
              />
              <span>
                <span className="text-yellow font-bold">{labels.extras}</span>
                {' : '}
                {e}
              </span>
            </li>
          ))}
        </ul>
      )}

      {p.note && <p className="text-body-s-reg mb-6 opacity-70">{p.note}</p>}

      {p.tip && (
        <p className="text-body-s-reg border-yellow mb-6 rounded-[12px] border p-4">
          {p.tip}
        </p>
      )}

      <div className="mt-auto flex flex-col items-center gap-4 pt-4">
        {closed ? (
          <span
            aria-disabled="true"
            className="btn w-full cursor-not-allowed bg-white/15 text-white uppercase"
          >
            {labels.closed}
          </span>
        ) : (
          <Link
            href={href}
            className="btn-yellow-fill group/cta w-full gap-2 uppercase"
          >
            {p.ctaLabel || labels.cta}
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-1"
            />
          </Link>
        )}
        {detailsHref && (
          <Link href={detailsHref} className="link-white text-cta-s">
            {labels.details}
          </Link>
        )}
      </div>
    </article>
  )
}
