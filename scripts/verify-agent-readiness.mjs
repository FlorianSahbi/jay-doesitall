#!/usr/bin/env node
// @path: scripts/verify-agent-readiness.mjs
//
// Vérifie les points de lisibilité par les agents sur un site déployé.
// Usage : node scripts/verify-agent-readiness.mjs [https://www.jaydoesitall.com]
const BASE = (
  process.argv[2] ||
  process.env.BASE_URL ||
  'https://www.jaydoesitall.com'
).replace(/\/$/, '')
const PROBE = `/__agent-404-probe-${Date.now().toString(36)}`
const results = []
const check = (name, ok, detail = '') =>
  results.push({ name, ok: !!ok, detail })

async function get(path, accept) {
  const res = await fetch(BASE + path, {
    headers: accept ? { Accept: accept } : {},
    redirect: 'follow',
  })
  return {
    status: res.status,
    type: res.headers.get('content-type') || '',
    vary: res.headers.get('vary') || '',
    body: await res.text(),
  }
}
const varyAccept = (v) =>
  v.split(',').some((x) => x.trim().toLowerCase() === 'accept')

const md = await get('/', 'text/markdown')
check('Accueil en Markdown : 200', md.status === 200, String(md.status))
check(
  'Accueil en Markdown : Content-Type text/markdown',
  md.type.startsWith('text/markdown'),
  md.type,
)
check('Accueil en Markdown : Vary Accept', varyAccept(md.vary), md.vary)
check(
  'Accueil en Markdown : corps non vide',
  md.body.trim().startsWith('#') && md.body.length > 200,
  `${md.body.length} car.`,
)

const html = await get('/', 'text/html')
check(
  'Accueil en HTML : 200 text/html',
  html.status === 200 && html.type.startsWith('text/html'),
  `${html.status} ${html.type}`,
)
// Informatif : Next.js fixe lui-même le Vary des pages HTML ; le middleware s'exécute avant le cache,
// donc HTML et Markdown restent séparés même sans ce Vary.
if (!varyAccept(html.vary))
  console.log(`INFO Accueil en HTML : Vary sans Accept (${html.vary})`)
check('Accueil en HTML : document HTML', /<html/i.test(html.body))

const nf = await get(PROBE, 'text/markdown')
check('404 Markdown : statut 404', nf.status === 404, String(nf.status))
check(
  '404 Markdown : Content-Type text/markdown',
  nf.type.startsWith('text/markdown'),
  nf.type,
)
check(
  '404 Markdown : au moins 20 caractères',
  nf.body.trim().length >= 20,
  `${nf.body.length} car.`,
)
check(
  '404 Markdown : lien vers llms.txt ou sitemap',
  /\]\([^)]*(llms\.txt|sitemap\.xml)\)/.test(nf.body),
)
const nfHtml = await get(PROBE, 'text/html')
check(
  '404 HTML : statut 404 en HTML',
  nfHtml.status === 404 && nfHtml.type.startsWith('text/html'),
  `${nfHtml.status} ${nfHtml.type}`,
)

const llms = await get('/llms.txt')
check('llms.txt : 200', llms.status === 200, llms.type)
check('llms.txt : H1 puis blockquote', /^# .+\n\n> /.test(llms.body))
check('llms.txt : section When to use', /^## When to use$/m.test(llms.body))
check('llms.txt : aucun titre H3 ou plus', !/^#{3,} /m.test(llms.body))
const full = await get('/llms-full.txt')
check(
  'llms-full.txt : 200',
  full.status === 200 && full.body.length > 1000,
  `${full.body.length} car.`,
)

for (const L of ['fr', 'en']) {
  const p = await get(`/${L}/privacy`, 'text/html')
  const text = p.body
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
  check(`/${L}/privacy : 200`, p.status === 200, String(p.status))
  check(
    `/${L}/privacy : plus de 500 caractères`,
    text.length > 500,
    `${text.length} car.`,
  )
}

const home = html.body
const ld = [
  ...home.matchAll(
    /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  ),
].flatMap((m) => {
  try {
    const j = JSON.parse(m[1])
    return j['@graph'] || [j]
  } catch {
    return []
  }
})
const person = ld.find((e) => [].concat(e['@type']).includes('Person'))
check(
  'JSON-LD Person : description',
  person &&
    typeof person.description === 'string' &&
    person.description.length > 20,
)

const sitemap = await get('/sitemap.xml')
check(
  'sitemap.xml : page Confidentialité',
  sitemap.status === 200 && sitemap.body.includes('/privacy'),
)
const robots = await get('/robots.txt')
check(
  'robots.txt : 200 avec Sitemap',
  robots.status === 200 && /Sitemap:/i.test(robots.body),
)

let failed = 0
for (const r of results) {
  if (!r.ok) failed++
  console.log(
    `${r.ok ? 'OK  ' : 'FAIL'} ${r.name}${r.detail ? ` (${r.detail})` : ''}`,
  )
}
console.log(
  `\n${results.length - failed}/${results.length} vérifications passées sur ${BASE}`,
)
process.exit(failed ? 1 : 0)
