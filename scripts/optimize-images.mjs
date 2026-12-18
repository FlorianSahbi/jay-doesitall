// @path: scripts/optimize-images.mjs
//
// Optimise les images de public/seed et met à jour les références dans src/content.
//   yarn images:optimize            optimise tout ce qui dépasse le seuil
//   yarn images:optimize --dry      affiche seulement ce qui serait fait
//
// - redimensionne à 2560 px de large maximum ;
// - convertit les PNG sans transparence utile en JPEG (mozjpeg, qualité 82),
//   et ceux avec transparence en WebP (qualité 85, sans perte de la couche alpha) ;
// - recompresse les JPEG trop lourds.
// Next.js sert ensuite chaque image en AVIF/WebP à la bonne taille : ce script réduit
// surtout le poids du dépôt et le temps de première optimisation.
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = process.cwd()
const PUBLIC = path.join(ROOT, 'public')
const SEED = path.join(PUBLIC, 'seed')
const CONTENT = path.join(ROOT, 'src', 'content')
const MAX_WIDTH = 2560
const THRESHOLD = 350 * 1024
const DRY = process.argv.includes('--dry')

async function walk(dir) {
  const out = []
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...(await walk(p)))
    else out.push(p)
  }
  return out
}

async function hasRealAlpha(file) {
  const img = sharp(file)
  const { hasAlpha } = await img.metadata()
  if (!hasAlpha) return false
  const { channels } = await img.stats()
  return channels[3] && channels[3].min < 250
}

const renames = new Map()
let saved = 0

for (const file of await walk(SEED)) {
  const ext = path.extname(file).toLowerCase()
  if (!['.png', '.jpg', '.jpeg'].includes(ext)) continue
  const { size } = await fs.stat(file)
  if (size < THRESHOLD) continue

  const isPng = ext === '.png'
  const toWebp = isPng && (await hasRealAlpha(file))
  const target = isPng
    ? file.replace(/\.png$/i, toWebp ? '.webp' : '.jpg')
    : file
  let pipeline = sharp(file)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
  pipeline = toWebp
    ? pipeline.webp({ quality: 85, alphaQuality: 100, effort: 6 })
    : pipeline.jpeg({ quality: 82, mozjpeg: true, progressive: true })

  const buf = await pipeline.toBuffer()
  // Déjà optimisée : on ne recompresse pas pour quelques octets.
  if (target === file && buf.length > size * 0.9) continue
  saved += size - buf.length
  const rel = (p) => '/' + path.relative(PUBLIC, p).split(path.sep).join('/')
  console.log(
    `${rel(file)}  ${(size / 1024).toFixed(0)} Ko -> ${rel(target)}  ${(buf.length / 1024).toFixed(0)} Ko`,
  )
  if (DRY) continue
  await fs.writeFile(target, buf)
  if (target !== file) {
    await fs.unlink(file)
    renames.set(rel(file), rel(target))
  }
}

if (!DRY && renames.size) {
  for (const json of (await walk(CONTENT)).filter((f) => f.endsWith('.json'))) {
    let txt = await fs.readFile(json, 'utf8')
    let changed = false
    for (const [from, to] of renames) {
      if (txt.includes(`"${from}"`)) {
        txt = txt.split(`"${from}"`).join(`"${to}"`)
        changed = true
      }
    }
    if (changed) await fs.writeFile(json, txt)
  }
}

console.log(
  `\n${(saved / 1024 / 1024).toFixed(1)} Mo économisés${DRY ? ' (simulation)' : ''}.`,
)
if (renames.size) {
  console.log(
    'Références hors src/content à vérifier :',
    [...renames.keys()].join(', '),
  )
}
