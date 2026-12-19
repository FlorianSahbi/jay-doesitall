// @path: src/lib/media.ts
import 'server-only'
import fs from 'node:fs'
import path from 'node:path'

export type VideoSource = { src: string; type: string; media?: string }

const exists = (publicPath: string) =>
  fs.existsSync(path.join(process.cwd(), 'public', publicPath))

/**
 * À partir de /seed/x/video.mp4, propose les variantes présentes à côté du fichier :
 * video_mobile.webm / video_mobile.mp4 (écrans < 768 px), video.webm, puis le MP4 d'origine.
 * Le navigateur prend la première source compatible : WebM est ~40 % plus léger.
 */
export function videoSources(mp4: string): VideoSource[] {
  const base = mp4.replace(/\.mp4$/i, '')
  const mobile = '(max-width: 767px)'
  const candidates: VideoSource[] = [
    { src: `${base}_mobile.webm`, type: 'video/webm', media: mobile },
    { src: `${base}_mobile.mp4`, type: 'video/mp4', media: mobile },
    { src: `${base}.webm`, type: 'video/webm' },
  ]
  return [
    ...candidates.filter((c) => exists(c.src)),
    { src: mp4, type: 'video/mp4' },
  ]
}
