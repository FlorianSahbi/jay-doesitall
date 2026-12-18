// @path: src/components/shared/ServicePlanCard.tsx
import { ArrowRight } from 'lucide-react'
import FeatureLine from './FeatureLine'
import { Link } from '@/i18n/navigation'
import TiltCard from '@/components/motion/TiltCard'
import type { ServicePlan } from '@/content/schemas/services'

type ServicePlanCardProps = Pick<
  ServicePlan,
  'title' | 'price' | 'features' | 'type' | 'highlighted'
> & { className?: string; href?: string; ctaLabel?: string }

/** Formule tarifaire. `highlighted` ajoute une bordure lumineuse animée. */
export default function ServicePlanCard({
  title,
  price,
  features,
  type,
  highlighted,
  className = '',
  href,
  ctaLabel,
}: ServicePlanCardProps) {
  return (
    <TiltCard max={2} className="rounded-4xl">
      <article
        className={[
          'flex h-full flex-col rounded-4xl bg-black p-8 text-white transition-transform duration-500',
          highlighted ? 'border-beam' : '',
          className,
        ].join(' ')}
      >
        {type ? <p className="text-caption text-yellow mb-3">{type}</p> : null}

        <h2 className="text-title-2 mb-8 uppercase">{title}</h2>

        {features.length > 0 && (
          <ul className="mb-10 space-y-4">
            {features.map((f) => (
              <FeatureLine key={f}>{f}</FeatureLine>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-4 text-center">
          {price && (
            <p className="text-title-2 text-yellow uppercase">{price}</p>
          )}
          {href && ctaLabel && (
            <Link
              href={href}
              className="btn-yellow-fill group/cta mt-6 w-full gap-2 uppercase"
            >
              {ctaLabel}
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-1"
              />
            </Link>
          )}
        </div>
      </article>
    </TiltCard>
  )
}
