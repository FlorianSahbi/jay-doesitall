// @path: src/app/keystatic/layout.tsx
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import KeystaticApp from './keystatic'
import { adminEnabled } from './enabled'

export const metadata = {
  title: 'Admin - Jay Doesitall',
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: ReactNode }) {
  if (!adminEnabled) notFound()
  return (
    <html lang="fr">
      <body>
        <KeystaticApp />
        {children}
      </body>
    </html>
  )
}
