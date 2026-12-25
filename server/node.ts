// Runs the game on a Node server over WebSocket.
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { WebSocketServer } from 'ws'
import { createGame } from './game'

export async function serve({ port, host = '0.0.0.0', origins }: { port: number; host?: string; origins: string[] }) {
  const game = createGame()
  // the plain page lets the host check that the server is up
  const web = createServer((_, res) => res.end('Holi game server'))
  const sockets = new WebSocketServer({
    server: web, maxPayload: 4096,
    // Browsers say which website is calling; only ours may. The checks inside the game do not rely on this.
    verifyClient: ({ origin }: { origin: string }) => origins.includes(origin),
  })
  const alive = new WeakSet<object>()
  sockets.on('connection', ws => {
    const line = game.connect({ send: m => ws.send(JSON.stringify(m)), drop: replaced => ws.close(replaced ? 4000 : 1000) })
    alive.add(ws)
    ws.on('pong', () => alive.add(ws))
    ws.on('message', data => line.receive(String(data)))
    ws.on('close', () => line.close())
    ws.on('error', () => ws.terminate())
  })
  // a phone that stops answering is treated as away
  const beat = setInterval(() => {
    for (const ws of sockets.clients) {
      if (!alive.has(ws)) { ws.terminate(); continue }
      alive.delete(ws)
      ws.ping()
    }
    game.sweep()
  }, 10_000)
  await new Promise<void>((ok, no) => { web.once('error', no); web.listen(port, host, () => ok()) })
  return {
    port: (web.address() as AddressInfo).port,
    close: () => { clearInterval(beat); for (const ws of sockets.clients) ws.terminate(); sockets.close(); web.close() },
  }
}
