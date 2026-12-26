import { useEffect, useRef, useState } from 'react'
import { stopAfter } from '../lib/chairs'
import { CAROLS, startMusic, stopMusic } from '../lib/music'
import { useAwake } from './hooks'
import { Icon } from './icons'

export function Chairs() {
  useAwake()
  const [state, setState] = useState<'ready' | 'playing' | 'stopped'>('ready')
  const [round, setRound] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const halt = () => { clearTimeout(timer.current); stopMusic() }
  const play = () => {
    halt()
    startMusic(round % CAROLS.length, 0.35) // louder than the background music: people are moving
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

  return (
    <section className={`card center chairs ${state}`}>
      <Icon name="chair" />
      <div aria-live="assertive">
        <strong>{state === 'playing' ? 'Walk around the chairs…' : state === 'stopped' ? 'Sit down!' : 'Ready?'}</strong>
      </div>
      <span>{state === 'ready' ? 'Set out one chair fewer than the players. Turn your volume up.'
        : state === 'playing' ? 'The music can stop at any moment.'
        : 'Who is left standing is out. Take a chair away.'}</span>
      {state === 'playing'
        ? <button onClick={() => { halt(); setState('ready') }}>Cancel</button>
        : <button className="main" onClick={play}>{state === 'stopped' ? 'Next round' : 'Start the music'}</button>}
    </section>
  )
}
