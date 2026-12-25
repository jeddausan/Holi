// The same game over real connections.
import { afterAll, beforeAll, expect, test } from 'vitest'
import WebSocket from 'ws'
import { serve } from '../server/node'

const SITE = 'https://jeddausan.github.io'
let server: Awaited<ReturnType<typeof serve>>
beforeAll(async () => { server = await serve({ port: 0, host: '127.0.0.1', origins: [SITE] }) })
afterAll(() => server.close())

type Msg = Record<string, any>
function dial(origin = SITE) {
  const ws = new WebSocket(`ws://127.0.0.1:${server.port}`, { origin })
  const got: Msg[] = []
  ws.on('message', d => got.push(JSON.parse(String(d))))
  const open = new Promise<boolean>(ok => { ws.on('open', () => ok(true)); ws.on('error', () => ok(false)) })
  const until = async (find: (m: Msg) => boolean) => {
    for (let i = 0; i < 300; i++) { const m = got.findLast(find); if (m) return m; await new Promise(ok => setTimeout(ok, 10)) }
    throw new Error('no such message: ' + JSON.stringify(got.slice(-2)))
  }
  return { ws, got, open, until, say: (m: unknown) => ws.send(JSON.stringify(m)) }
}

test('phones on real connections stay in step, and reconnect', async () => {
  const phones = [dial(), dial(), dial(), dial()]
  await Promise.all(phones.map(p => p.open))
  phones[0].say({ t: 'create', name: 'Ana' })
  const { code } = await phones[0].until(m => m.t === 'welcome')
  for (const [i, p] of phones.entries()) if (i) { p.say({ t: 'join', code, name: `P${i}` }); await p.until(m => m.t === 'welcome') }
  for (const p of phones) {
    p.say({ t: 'offer' })
    const { cards } = await p.until(m => m.t === 'offer')
    p.say({ t: 'act', action: { type: 'choose', card: cards[0] } })
  }
  await phones[0].until(m => m.t === 'state' && m.room.players.length === 4 && m.room.players.every((x: Msg) => x.card))
  phones[0].say({ t: 'act', action: { type: 'start' } })
  for (let i = 0; i < 20; i++) phones[0].say({ t: 'act', action: { type: 'draw' } })
  const seen = await Promise.all(phones.map(p => p.until(m => m.t === 'state' && m.room.called.length === 20)))
  for (const s of seen) expect(s.room).toEqual(seen[0].room)

  const { token } = await phones[2].until(m => m.t === 'welcome')
  phones[2].ws.close()
  await phones[0].until(m => m.t === 'state' && m.room.players[2]?.online === false)
  const back = dial()
  await back.open
  back.say({ t: 'resume', token })
  expect((await back.until(m => m.t === 'state')).room.called).toEqual(seen[0].room.called)
  for (const p of [...phones, back]) p.ws.close()
})
test('a page on another website cannot connect', async () => {
  expect(await dial('https://evil.example').open).toBe(false)
})
test('the host can check the server is up', async () => {
  expect(await (await fetch(`http://127.0.0.1:${server.port}/`)).text()).toMatch(/Holi/)
})
