// @path: src/app/api/keystatic/[...params]/route.ts
import { makeRouteHandler } from '@keystatic/next/route-handler'
import config from '../../../../../keystatic.config'
import { adminEnabled } from '../../../keystatic/enabled'

const handler = makeRouteHandler({ config })
const disabled = () => new Response('Not found', { status: 404 })

export const GET = adminEnabled ? handler.GET : disabled
export const POST = adminEnabled ? handler.POST : disabled
