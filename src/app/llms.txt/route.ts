// @path: src/app/llms.txt/route.ts
import { buildLlmsTxt } from '@/lib/llms'

// Régénéré toutes les 12 h : durées qui changent au 1er janvier.
export const revalidate = 43200

export async function GET() {
  return new Response(await buildLlmsTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
