// @path: src/components/globals/Footer.tsx

import { Link } from '@/i18n/navigation'
import SocialBadge from '@/components/shared/SocialBadge'
import type { NavMenuItem, SocialLink } from '@/content/schemas/globals'

type FooterProps = {
  menu: NavMenuItem[]
  socials: SocialLink[]
  followLabel: string
  copyright: string
  privacyLabel: string
  legalLabel: string
}

export default function Footer({
  menu,
  socials,
  followLabel,
  copyright,
  privacyLabel,
  legalLabel,
}: FooterProps) {
  return (
    <footer className="grid-layout col-span-full bg-black">
      <div className="col-span-4 col-start-2 md:col-span-12 md:col-start-2 lg:mb-16 lg:flex lg:items-end lg:justify-between">
        <nav className="text-title-3 lg:text-title-2 mt-16 flex flex-col gap-6 text-white uppercase md:gap-4">
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-yellow w-max transition-[color,translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-1"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-10 mb-20 lg:mb-0">
          <div className="mb-10 flex md:mb-2.5">
            <span className="text-title-4 lg:text-title-3 relative top-0.5 mr-4 content-center text-white">
              {followLabel}
            </span>

            <div className="flex items-center gap-3">
              {socials.map((s) => (
                <SocialBadge
                  key={s.label}
                  href={s.href}
                  label={s.label}
                  icon={s.icon}
                />
              ))}
            </div>
          </div>

          <p className="text-dark-grey font-sans text-[12px] font-light normal-case">
            {copyright}
            {' · '}
            <Link
              href="/privacy"
              className="underline-offset-2 transition-colors duration-500 hover:text-white hover:underline"
            >
              {privacyLabel}
            </Link>
            {' · '}
            <Link
              href="/legal"
              className="underline-offset-2 transition-colors duration-500 hover:text-white hover:underline"
            >
              {legalLabel}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
