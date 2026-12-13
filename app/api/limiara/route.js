import {handle, localStorageForTests} from '../../../backend/service.js'
import {Fault} from '../../../backend/rules.js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const local = process.env.NODE_ENV === 'development' ? localStorageForTests() : null
const MAX_BODY_BYTES = 20_000
const response = (data, status = 200) => Response.json(data, {
  status,
  headers: {
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  },
})

async function cloudflare(payload) {
  const endpoint = process.env.LIMIARA_API_URL
  const key = process.env.LIMIARA_KEY
  if (!endpoint || !key) throw new Error('Backend não configurado')

  const url = new URL(endpoint)
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.workers.dev')) {
    throw new Error('Endpoint Cloudflare inválido')
  }

  const upstream = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8_000),
  })

  if (!upstream.ok) throw new Error(`Cloudflare ${upstream.status}`)
  return upstream.json()
}

export async function POST(request) {
  try {
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json') ||
        request.headers.get('sec-fetch-site') === 'cross-site') {
      return response({error: 'Origem inválida.'}, 403)
    }

    const length = Number(request.headers.get('content-length') || 0)
    if (length > MAX_BODY_BYTES) return response({error: 'Pedido muito extenso.'}, 413)

    const raw = await request.text()
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
      return response({error: 'Pedido muito extenso.'}, 413)
    }

    const payload = JSON.parse(raw)
    if (!payload || typeof payload.op !== 'string' || payload.op.length > 32) {
      return response({error: 'Dados inválidos.'}, 400)
    }

    const store = local || cloudflare
    return response(await handle(payload, request.headers.get('x-limiara') || '', store))
  } catch (error) {
    if (error instanceof Fault) return response({error: error.message}, error.status)
    if (error instanceof SyntaxError) return response({error: 'Formato inválido.'}, 400)
    console.error('Limiara API:', error.message)
    return response({error: 'Não foi possível acessar a base. Tente novamente.'}, 503)
  }
}
