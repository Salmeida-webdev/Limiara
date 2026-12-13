import assert from 'node:assert/strict'
import test from 'node:test'
import {examples} from './demo.js'

process.env.NODE_ENV = 'development'
const {POST} = await import('../app/api/limiara/route.js')

const send = (body, headers = {'content-type': 'application/json'}) => POST(new Request(
  'https://limiara.test/api/limiara',
  {method: 'POST', headers, body},
))

test('protege a rota contra origem, formato e payloads inválidos', async () => {
  assert.equal((await send('{}', {'content-type': 'text/plain'})).status, 403)
  assert.equal((await send('{}', {'content-type': 'application/json', 'sec-fetch-site': 'cross-site'})).status, 403)
  assert.equal((await send('{')).status, 400)
  assert.equal((await send('{}', {'content-type': 'application/json', 'content-length': '20001'})).status, 413)
  assert.equal((await send(JSON.stringify({op: 'x'.repeat(33)}))).status, 400)
})

test('autentica o perfil, cria sessão e devolve estado sem cache', async () => {
  const denied = await send(JSON.stringify({op: 'login', email: examples[0].email, password: 'errada'}))
  assert.equal(denied.status, 401)

  const login = await send(JSON.stringify({op: 'login', email: examples[0].email, password: examples[0].password}))
  assert.equal(login.status, 200)
  assert.equal(login.headers.get('cache-control'), 'private, no-store')
  const {session} = await login.json()
  assert.equal(typeof session, 'string')

  const state = await send(JSON.stringify({op: 'state'}), {
    'content-type': 'application/json',
    'x-limiara': session,
  })
  assert.equal(state.status, 200)
  assert.equal(state.headers.get('x-content-type-options'), 'nosniff')
  assert.equal((await state.json()).me, 1)

  const noSession = await send(JSON.stringify({op: 'state'}))
  assert.equal(noSession.status, 401)
})
