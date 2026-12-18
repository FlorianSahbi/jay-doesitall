// @path: src/components/shared/ServicePlanCard.tsx
import FeatureLine from './FeatureLine'
import TiltCard from '@/components/motion/TiltCard'
import type { ServicePlan } from '@/content/schemas/services'

type ServicePlanCardProps = Pick<
  ServicePlan,
  'title' | 'price' | 'features' | 'type' | 'highlighted'
> & { className?: string }

/** Formule tarifaire. `highlighted` ajoute une bordure lumineuse animée. */
export default function ServicePlanCard({
  title,
  price,
  features,
  type,
  highlighted,
  className = '',
}: ServicePlanCardProps) {
  return (
    <TiltCard max={4} className="rounded-4xl">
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

        {price && (
          <p className="text-title-2 text-yellow mt-auto pt-4 text-center uppercase">
            {price}
          </p>
        )}
      </article>
    </TiltCard>
  )
}
