// @path: src/lib/availability.ts
/** Date du jour à Paris, au format AAAA-MM-JJ. */
export function todayInParis() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

/** Inscriptions closes : la date limite (incluse) est passée. */
export const isClosed = (availableUntil: string, today = todayInParis()) =>
  !!availableUntil && today > availableUntil
