// @path: src/app/keystatic/enabled.ts
const mode = process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE ?? ''

/**
 * En production, l'admin n'est servi que si un stockage distant est configuré :
 * GitHub, ou Keystatic Cloud avec son identifiant de projet.
 */
export const adminEnabled =
  process.env.NODE_ENV !== 'production' ||
  mode === 'github' ||
  (mode === 'cloud' && !!process.env.NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT)
