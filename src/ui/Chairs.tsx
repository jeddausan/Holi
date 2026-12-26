import { useEffect, useRef, useState } from 'react'
import { stopAfter } from '../lib/chairs'
import { startMusic, stopMusic } from '../lib/music'
import { names } from '../lib/raffle'
import type { Saved } from '../lib/store'
import { useAwake } from './hooks'
import { Fireworks } from './Midnight'
import { Icon } from './icons'

export function Chairs({ saved, save }: { saved: Saved; save: (part: Partial<Saved>) => void }) {
  const all = names(saved.chairs)
  const [out, setOut] = useState<string[]>([])
  const still = all.filter(n => !out.includes(n))
  const winner = all.length > 1 && still.length === 1 ? still[0] : null
  useAwake()
  const [state, setState] = useState<'ready' | 'playing' | 'stopped'>('ready')
  const [round, setRound] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const halt = () => { clearTimeout(timer.current); stopMusic() }
  const play = () => {
    halt()
    startMusic(round, 0.35) // louder than the background music: people are moving
    setRound(round + 1)
    setState('playing')
    timer.current = setTimeout(() => { stopMusic(); navigator.vibrate?.([200, 100, 200]); setState('stopped') }, stopAfter())
  }
  useEffect(() => {
    // a timer that runs on while the app is away would stop the music unheard
    const away = () => { if (document.hidden) { halt(); setState('ready') } }
    document.addEventListener('visibilitychange', away)
    return () => { document.removeEventListener('visibilitychange', away); halt() }
  }, [])

  if (winner) return (
    <section className="card center chairs stopped">
      <Fireworks />
      <span>Last one standing</span>
      <strong>{winner}</strong>
      <button onClick={() => { setOut([]); setState('ready') }}>Play again</button>
    </section>
  )

  return (
    <>
    <section className={`card center chairs ${state}`}>
      <Icon name="chair" />
      <div aria-live="assertive">
        <strong>{state === 'playing' ? 'Walk around the chairs…' : state === 'stopped' ? 'Sit down!' : 'Ready?'}</strong>
      </div>
      <span>{state === 'ready' ? 'Set out one chair fewer than the players. Turn your volume up.'
        : state === 'playing' ? 'The music can stop at any moment.'
        : 'Who is left standing is out. Take a chair away.'}</span>
      {state === 'stopped' && still.length > 1 && (
        <div className="out" role="group" aria-label="Who is out?">
          <span>Tap who is out:</span>
          {still.map(n => <button key={n} onClick={() => { setOut([...out, n]); setState('ready') }}>{n}</button>)}
        </div>
      )}
      {state === 'playing'
        ? <button onClick={() => { halt(); setState('ready') }}>Cancel</button>
        : <button className="main" onClick={play}>{state === 'stopped' ? 'Next round' : 'Start the music'}</button>}
    </section>
    {state !== 'playing' && (
      <section className="card">
        <label htmlFor="chair-names">Players, one on each line (optional)</label>
        <textarea id="chair-names" rows={6} value={saved.chairs} onChange={e => { save({ chairs: e.target.value }); setOut([]) }} />
        {all.length > 1 && <span>{still.length} still in{out.length ? `. Out: ${out.join(', ')}` : ''}</span>}
      </section>
    )}
    </>
  )
}
