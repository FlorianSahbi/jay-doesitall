// @path: src/lib/negotiation.ts
// Négociation de contenu HTTP (RFC 9110, §12.5.1) : le client préfère-t-il Markdown à HTML ?
// Sans dépendance serveur : utilisé par le middleware (runtime Edge).

type Range = { type: string; subtype: string; q: number; index: number }

function parseAccept(header: string): Range[] {
  return header
    .split(',')
    .map((part, index) => {
      const [media, ...params] = part.trim().split(';')
      const [type = '', subtype = ''] = media.trim().toLowerCase().split('/')
      let q = 1
      for (const p of params) {
        const [k, v] = p.trim().split('=')
        if (k?.toLowerCase() === 'q') {
          const n = Number(v)
          q = Number.isFinite(n) ? Math.min(Math.max(n, 0), 1) : 0
        }
      }
      return { type, subtype, q, index }
    })
    .filter((r) => r.type && r.subtype)
}

/** Qualité accordée à un type précis : la plage la plus spécifique l'emporte. */
function quality(ranges: Range[], type: string, subtype: string) {
  const match =
    ranges.find((r) => r.type === type && r.subtype === subtype) ??
    ranges.find((r) => r.type === type && r.subtype === '*') ??
    ranges.find((r) => r.type === '*' && r.subtype === '*')
  return match
    ? { q: match.q, index: match.index, exact: match.subtype === subtype }
    : null
}

/**
 * Vrai si `Accept` demande explicitement text/markdown et le préfère à text/html.
 * À qualité égale, l'ordre d'apparition départage. Un navigateur (text/html, *\/*) reçoit du HTML.
 */
export function prefersMarkdown(accept: string | null | undefined): boolean {
  if (!accept) return false
  const ranges = parseAccept(accept)
  const md = quality(ranges, 'text', 'markdown')
  if (!md || !md.exact || md.q <= 0) return false
  const html = quality(ranges, 'text', 'html')
  if (!html || html.q <= 0) return true
  if (md.q !== html.q) return md.q > html.q
  return md.index < html.index
}
