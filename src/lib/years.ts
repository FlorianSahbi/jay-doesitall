// @path: src/lib/years.ts
//
// Durées qui augmentent seules chaque 1er janvier (heure de Paris).
// Dans le contenu, `{{5@2027}}` vaut 5 en 2027 (et avant), 6 en 2028, 7 en 2029…
// Ex. : « ambassadeur On depuis {{5@2027}} ans ».

const TOKEN = /\{\{\s*(\d{1,3})\s*@\s*(\d{4})\s*\}\}/g

/** Année en cours à Paris. */
export function parisYear(now: Date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat('en', {
      year: 'numeric',
      timeZone: 'Europe/Paris',
    }).format(now),
  )
}

/** Remplace les jetons `{{n@année}}` d'un texte par la valeur de l'année en cours. */
export function resolveYears(text: string, now: Date = new Date()): string {
  const year = parisYear(now)
  return text.replace(TOKEN, (_, n: string, anchor: string) =>
    String(Number(n) + Math.max(0, year - Number(anchor))),
  )
}

/** Applique `resolveYears` à toutes les chaînes d'une donnée JSON. */
export function resolveYearsDeep<T>(data: T, now: Date = new Date()): T {
  if (typeof data === 'string') return resolveYears(data, now) as T
  if (Array.isArray(data)) return data.map((d) => resolveYearsDeep(d, now)) as T
  if (data && typeof data === 'object') {
    return Object.fromEntries(
      Object.entries(data).map(([k, v]) => [k, resolveYearsDeep(v, now)]),
    ) as T
  }
  return data
}
