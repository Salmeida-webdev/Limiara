const response = (data, status = 200) => Response.json(data, {
  status,
  headers: {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'},
})
const isDigest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value)
const sql = (db, statement, ...params) => params.length
  ? db.prepare(statement).bind(...params)
  : db.prepare(statement)

const worker = {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response(null, {status: 405, headers: {Allow: 'POST'}})
    }
    if (!env.KEY || !env.DB || request.headers.get('authorization') !== `Bearer ${env.KEY}`) {
      return response({}, 403)
    }
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
      return response({}, 415)
    }

    const size = Number(request.headers.get('content-length') || 0)
    if (size > 1_200_000) return response({}, 413)

    let body
    try {
      const raw = await request.text()
      if (new TextEncoder().encode(raw).byteLength > 1_200_000) return response({}, 413)
      body = JSON.parse(raw)
    } catch {
      return response({}, 400)
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return response({}, 400)

    const db = env.DB
    const q = (statement, ...params) => sql(db, statement, ...params)

    if (body.type === 'read' && isDigest(body.digest)) {
      const [workspace, events, session] = await db.batch([
        q('SELECT * FROM workspace WHERE id=1'),
        q('SELECT event FROM events ORDER BY id DESC LIMIT 3000'),
        q('SELECT person FROM sessions WHERE digest=? AND expires>?', body.digest, Date.now()),
      ])
      return response({
        row: workspace.results?.[0],
        logs: (events.results || []).map(item => JSON.parse(item.event)),
        person: session.results?.[0]?.person,
      })
    }

    if (body.type === 'login' && isDigest(body.digest) && isDigest(body.next) &&
        Number.isInteger(body.person) && body.person > 0 && body.person <= 16) {
      await db.batch([
        q('DELETE FROM sessions WHERE expires<=? OR digest=?', Date.now(), body.digest),
        q('INSERT INTO sessions VALUES(?,?,?)', body.next, body.person, Date.now() + 28_800_000),
      ])
      return response({ok: true})
    }

    if (body.type === 'logout' && isDigest(body.digest)) {
      await q('DELETE FROM sessions WHERE digest=?', body.digest).run()
      return response({ok: true})
    }

    if (body.type === 'commit' && Number.isSafeInteger(body.rev) && body.rev > 0 &&
        typeof body.data === 'string' && body.data.length <= 950_000 &&
        Array.isArray(body.events) && body.events.length <= 50) {
      const statements = [...body.events].reverse().map(event => q(
        'INSERT INTO events(revision,event) SELECT revision+1, ? FROM workspace WHERE id=1 AND revision=?',
        JSON.stringify(event), body.rev,
      ))
      statements.push(q(
        'UPDATE workspace SET data=?,revision=revision+1 WHERE id=1 AND revision=?',
        body.data, body.rev,
      ))
      const writes = await db.batch(statements)
      return response({ok: writes.at(-1).meta.changes === 1})
    }

    return response({}, 400)
  },
}

export default worker
