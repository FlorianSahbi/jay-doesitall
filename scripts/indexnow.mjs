// @path: scripts/indexnow.mjs
//
// Signale toutes les pages du sitemap à IndexNow (Bing, Yandex, Seznam, Naver…).
// L'index de Bing alimente aussi la recherche de ChatGPT et de Copilot.
// Usage : node scripts/indexnow.mjs [https://www.jaydoesitall.com]
// Lancé automatiquement après chaque mise en production (.github/workflows/indexnow.yml).
const KEY = '5fa13cd008af16966bc1834593f61d37' // clé publique, servie sur /5fa13cd008af16966bc1834593f61d37.txt
const SITE = (process.argv[2] || 'https://www.jaydoesitall.com').replace(/\/$/, '')

const sitemap = await (await fetch(`${SITE}/sitemap.xml`)).text()
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!urlList.length) throw new Error('Sitemap vide ou introuvable')

const keyRes = await fetch(`${SITE}/${KEY}.txt`)
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
  throw new Error(`Fichier de clé IndexNow introuvable sur ${SITE}/${KEY}.txt`)
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList,
  }),
})
// 200 : reçu ; 202 : reçu, clé en cours de validation
console.log(`IndexNow : ${urlList.length} URL envoyées, réponse ${res.status}`)
if (![200, 202].includes(res.status)) process.exit(1)
