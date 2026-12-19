// @path: src/components/contact/ContactForm.tsx
'use client'

import { AnimatePresence, m } from 'framer-motion'
import { Check } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import {
  Suspense,
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from 'react'
import { sendContactRequest } from '@/app/[lang]/contact/actions'
import type { ContactFormContent } from '@/content/schemas/contact'
import { subjectFor, summarize } from '@/lib/contact/format'
import { EASE_OUT } from '@/components/motion/ease'

export type ContactFormService = {
  slug: string
  title: string
  plans: { title: string; price?: string }[]
}

type Props = {
  content: ContactFormContent
  services: ContactFormService[]
  locale: 'fr' | 'en'
  email: string
}

type Prefill = { service: string; plan: number | null }

const UNDECIDED = '__undecided'

const field =
  'w-full rounded-[12px] border border-black/15 bg-white px-4 py-3.5 text-body-l-reg text-black outline-none transition-colors duration-300 placeholder:text-black/40 focus:border-black aria-[invalid=true]:border-red-600'

/** Pastille de choix : un bouton radio natif stylé, accessible au clavier. */
function Chip({
  name,
  value,
  checked,
  onChange,
  children,
}: {
  name: string
  value: string
  checked: boolean
  onChange: (v: string) => void
  children: ReactNode
}) {
  return (
    <label className="cursor-pointer">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="peer sr-only"
      />
      <span className="text-body-s-bold inline-flex items-center gap-2 rounded-[12px] border border-black/15 px-4 py-2.5 transition-colors duration-300 ease-out peer-checked:border-black peer-checked:bg-black peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-black hover:border-black">
        {checked && (
          <Check aria-hidden="true" className="text-yellow h-4 w-4" />
        )}
        {children}
      </span>
    </label>
  )
}

function Question({
  legend,
  children,
}: {
  legend: string
  children: ReactNode
}) {
  return (
    <fieldset className="mb-8">
      <legend className="text-caption mb-3">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

function Form({
  content: c,
  services,
  locale,
  email,
  prefill,
}: Props & { prefill: Prefill }) {
  const id = useId()
  const startedAt = useRef(Date.now())
  const [pending, startTransition] = useTransition()
  const [service, setService] = useState(prefill.service)
  const [plan, setPlan] = useState<number | null>(prefill.plan)
  const [goal, setGoal] = useState('')
  const [invalid, setInvalid] = useState<string[]>([])
  const [status, setStatus] = useState<'idle' | 'sent' | 'fallback' | 'error'>(
    'idle',
  )

  const selected = services.find((s) => s.slug === service)
  const plans = selected?.plans ?? []

  const chooseService = (v: string) => {
    setService(v)
    setPlan(null)
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    // Une prestation à formule unique : la formule est implicite.
    const planObj =
      plans.length === 1 ? plans[0] : plan !== null ? plans[plan] : undefined
    const data = {
      locale,
      service:
        selected?.title ?? (service === UNDECIDED ? c.undecidedLabel : ''),
      plan: planObj
        ? `${planObj.title}${planObj.price ? ` (${planObj.price})` : ''}`
        : '',
      goal,
      firstName: String(f.get('firstName') ?? ''),
      lastName: String(f.get('lastName') ?? ''),
      email: String(f.get('email') ?? ''),
      phone: String(f.get('phone') ?? ''),
      message: String(f.get('message') ?? ''),
      website: String(f.get('website') ?? ''),
      elapsed: Date.now() - startedAt.current,
    }
    startTransition(async () => {
      const res = await sendContactRequest(data).catch(
        () => ({ status: 'error' }) as const,
      )
      if (res.status === 'invalid') {
        setInvalid(res.fields)
        setStatus('error')
        return
      }
      setInvalid([])
      if (res.status === 'fallback') {
        const href = `mailto:${email}?subject=${encodeURIComponent(subjectFor(data))}&body=${encodeURIComponent(summarize(data))}`
        window.location.href = href
      }
      setStatus(res.status)
    })
  }

  if (status === 'sent' || status === 'fallback') {
    return (
      <m.div
        role="status"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className="bg-yellow rounded-2xl p-8 md:p-10"
      >
        <span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-black text-white">
          <Check aria-hidden="true" className="h-6 w-6" />
        </span>
        <p className="text-title-3 mb-3 uppercase">
          {status === 'fallback' ? c.fallbackTitle : c.successTitle}
        </p>
        <p className="text-body-l-reg">
          {status === 'fallback' ? c.fallbackText : c.successText}
        </p>
      </m.div>
    )
  }

  const err = (name: string) => invalid.includes(name) || undefined

  return (
    <form onSubmit={onSubmit} noValidate={false} className="relative">
      <h2 className="text-title-3 md:text-title-2 mb-8 uppercase">{c.title}</h2>

      {services.length > 0 && (
        <Question legend={c.serviceLabel}>
          {services.map((s) => (
            <Chip
              key={s.slug}
              name={`${id}-service`}
              value={s.slug}
              checked={service === s.slug}
              onChange={chooseService}
            >
              {s.title}
            </Chip>
          ))}
          <Chip
            name={`${id}-service`}
            value={UNDECIDED}
            checked={service === UNDECIDED}
            onChange={chooseService}
          >
            {c.undecidedLabel}
          </Chip>
        </Question>
      )}

      <AnimatePresence initial={false}>
        {plans.length > 1 && (
          <m.div
            key={service}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <Question legend={c.planLabel}>
              {plans.map((p, i) => (
                <Chip
                  key={p.title}
                  name={`${id}-plan`}
                  value={String(i)}
                  checked={plan === i}
                  onChange={(v) => setPlan(Number(v))}
                >
                  {p.title}
                  {p.price && (
                    <span className="font-normal opacity-70">{p.price}</span>
                  )}
                </Chip>
              ))}
            </Question>
          </m.div>
        )}
      </AnimatePresence>

      {c.goals.length > 0 && (
        <Question legend={c.goalLabel}>
          {c.goals.map((g) => (
            <Chip
              key={g}
              name={`${id}-goal`}
              value={g}
              checked={goal === g}
              onChange={setGoal}
            >
              {g}
            </Chip>
          ))}
        </Question>
      )}

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor={`${id}-firstName`}
            className="text-caption mb-2 block"
          >
            {c.firstNameLabel}
          </label>
          <input
            id={`${id}-firstName`}
            name="firstName"
            required
            autoComplete="given-name"
            maxLength={80}
            aria-invalid={err('firstName')}
            className={field}
          />
        </div>
        <div>
          <label htmlFor={`${id}-lastName`} className="text-caption mb-2 block">
            {c.lastNameLabel}
          </label>
          <input
            id={`${id}-lastName`}
            name="lastName"
            required
            autoComplete="family-name"
            maxLength={80}
            aria-invalid={err('lastName')}
            className={field}
          />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="text-caption mb-2 block">
            {c.emailLabel}
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={160}
            aria-invalid={err('email')}
            className={field}
          />
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className="text-caption mb-2 block">
            {c.phoneLabel}
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            required
            minLength={6}
            autoComplete="tel"
            maxLength={40}
            aria-invalid={err('phone')}
            className={field}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor={`${id}-message`} className="text-caption mb-2 block">
            {c.messageLabel}{' '}
            <span className="font-normal normal-case opacity-60">
              ({c.optionalLabel})
            </span>
          </label>
          <textarea
            id={`${id}-message`}
            name="message"
            rows={4}
            maxLength={3000}
            placeholder={c.messagePlaceholder}
            className={`${field} resize-y`}
          />
        </div>
      </div>

      {/* Pot de miel anti-robots, invisible pour les humains */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {status === 'error' && (
        <p role="alert" className="text-body-s-reg mb-4 text-red-700">
          {c.errorText}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-yellow-fill w-full uppercase disabled:cursor-wait disabled:opacity-60 md:w-auto"
      >
        {pending ? c.sendingLabel : c.submitLabel}
      </button>
      {c.privacyText && (
        <p className="text-body-s-reg mt-4 opacity-60">{c.privacyText}</p>
      )}
    </form>
  )
}

/** Lit `?prestation=<slug>&formule=<n>` pour pré-remplir le formulaire. */
function WithParams(props: Props) {
  const params = useSearchParams()
  const slug = params.get('prestation') ?? ''
  const s = props.services.find((x) => x.slug === slug)
  const n = Number(params.get('formule'))
  const plan =
    s && Number.isInteger(n) && n >= 1 && n <= s.plans.length ? n - 1 : null
  return (
    <Form
      key={`${slug}-${plan}`}
      {...props}
      prefill={{ service: s ? slug : '', plan }}
    />
  )
}

/** Formulaire de contact court : prestation, formule, coordonnées (champs du Typeform). */
export default function ContactForm(props: Props) {
  return (
    <div id="formulaire" className="scroll-mt-28">
      <Suspense
        fallback={<Form {...props} prefill={{ service: '', plan: null }} />}
      >
        <WithParams {...props} />
      </Suspense>
    </div>
  )
}
