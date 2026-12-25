// @path: src/lib/lastmod.ts
//
// Date de dernière modification réelle d'une page, d'après l'historique git de son contenu.
// Sans historique git disponible au build, la date est omise : Google ignore un <lastmod>
// qui vaut toujours la date du déploiement.
import 'server-only'
import { execFileSync } from 'node:child_process'
import { LOCALES } from '@/i18n/locales'

const contentPaths = (path: string): string[] => {
  const ids =
    path === ''
      ? ['home', 'globals']
      : path === '/services'
        ? ['services', 'prestations']
        : path.startsWith('/services/')
          ? [`prestations/${path.slice('/services/'.length)}.json`]
          : [path.slice(1)]
  return LOCALES.flatMap((l) => ids.map((id) => `src/content/${l}/${id}`))
}

/** Date ISO du dernier commit touchant le contenu de la page, ou undefined. */
export function contentLastModified(path: string): string | undefined {
  try {
    const out = execFileSync(
      'git',
      ['log', '-1', '--format=%cI', '--', ...contentPaths(path)],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 },
    ).trim()
    return out && !Number.isNaN(Date.parse(out)) ? out : undefined
  } catch {
    return undefined
  }
}
