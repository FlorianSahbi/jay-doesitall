// @path: src/app/keystatic/enabled.ts
/** En production, l'admin n'est servi que si un stockage distant (GitHub ou Cloud) est configuré. */
export const adminEnabled =
  process.env.NODE_ENV !== 'production' ||
  ['github', 'cloud'].includes(process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE ?? '')
