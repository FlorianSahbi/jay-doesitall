// @path: src/app/llms-full.txt/route.ts
import { buildLlmsFullTxt } from '@/lib/llms'

// Régénéré toutes les 12 h : durées qui changent au 1er janvier.
export const revalidate = 43200

export async function GET() {
  return new Response(await buildLlmsFullTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
