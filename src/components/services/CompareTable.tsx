// @path: src/components/services/CompareTable.tsx
import { Link } from '@/i18n/navigation'
import type {
  ServiceContent,
  ServicesIndexContent,
} from '@/content/schemas/services'

type Props = {
  services: ServiceContent[]
  labels: ServicesIndexContent['compare']
  /** Prestation consultée : ses lignes sont mises en avant, les autres mènent à leur page. */
  currentSlug?: string
  currentLabel?: string
}

/** Tableau comparatif des formules, de la moins chère à la plus chère. */
export default function CompareTable({
  services,
  labels: l,
  currentSlug,
  currentLabel,
}: Props) {
  const rows = services
    .flatMap((s) => s.plans.map((p) => ({ ...p, slug: s.slug })))
    .filter((p) => Object.values(p.compare).some(Boolean))
    .sort(
      (a, b) =>
        (a.priceAmount ?? Infinity) - (b.priceAmount ?? Infinity) ||
        a.title.localeCompare(b.title),
    )
  if (!l.title || rows.length < 2) return null

  // Sur mobile : Formule, Prix, Engagement. Suivi, contact et places sont détaillés dans les fiches.
  const cols = [
    { label: l.price, mobile: true },
    { label: l.commitment, mobile: true },
    { label: l.followUp, mobile: false },
    { label: l.contact, mobile: false },
    { label: l.seats, mobile: false },
  ]
  const desktopOnly = 'hidden md:table-cell'
  return (
    <section className="mt-16 md:mt-24">
      <h2 className="text-title-2 md:text-title-1 mb-8 uppercase">{l.title}</h2>
      <div className="-mx-8 overflow-x-auto px-8 md:mx-0 md:px-0">
        <table className="text-body-s-reg w-full border-collapse text-left md:min-w-[720px]">
          <thead>
            <tr className="border-b-2 border-black">
              <th scope="col" className="text-caption py-4 pr-2 md:pr-4">
                {l.formula}
              </th>
              {cols.map((c) => (
                <th
                  key={c.label}
                  scope="col"
                  className={`text-caption px-2 py-4 md:px-4 ${c.mobile ? '' : desktopOnly}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const current =
                currentSlug !== undefined && p.slug === currentSlug
              return (
                <tr
                  key={`${p.slug}-${p.title}`}
                  aria-current={current ? 'true' : undefined}
                  className={`border-b border-black/10 align-top transition-colors duration-500 ${
                    current ? 'bg-yellow/40' : 'hover:bg-yellow/15'
                  }`}
                >
                  <th
                    scope="row"
                    className={`text-body-s-bold py-4 pr-2 uppercase md:pr-4 ${current ? 'pl-4' : ''}`}
                  >
                    {currentSlug && !current ? (
                      <Link href={`/services/${p.slug}`} className="btn-link">
                        {p.title}
                      </Link>
                    ) : (
                      p.title
                    )}
                    {current && currentLabel && (
                      <span className="text-caption mt-1 block normal-case">
                        {currentLabel}
                      </span>
                    )}
                  </th>
                  <td className="px-2 py-4 font-bold whitespace-nowrap md:px-4">
                    {p.price}
                  </td>
                  <td className="px-2 py-4 md:px-4">{p.compare.commitment}</td>
                  <td className={`px-4 py-4 ${desktopOnly}`}>
                    {p.compare.followUp}
                  </td>
                  <td className={`px-4 py-4 ${desktopOnly}`}>
                    {p.compare.contact}
                  </td>
                  <td className={`px-4 py-4 ${desktopOnly}`}>
                    {p.compare.seats}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
