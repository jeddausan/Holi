import { useEffect, useRef, useState } from 'react'
import { stopAfter } from '../lib/chairs'
import { startMusic, stopMusic } from '../lib/music'
import { playWhistle, wakeSound } from '../lib/sound'
import { names } from '../lib/raffle'
import type { Saved } from '../lib/store'
import { useAwake } from './hooks'
import { Fireworks } from './Midnight'
import { Icon } from './icons'

type Source = 'holi' | 'file' | 'other'
const SOURCES: [Source, string][] = [['holi', 'Holi’s tunes'], ['file', 'My song'], ['other', 'Another app']]

export function Chairs({ saved, save }: { saved: Saved; save: (part: Partial<Saved>) => void }) {
  const all = names(saved.chairs)
  const [out, setOut] = useState<string[]>([])
  const still = all.filter(n => !out.includes(n))
  const winner = all.length > 1 && still.length === 1 ? still[0] : null
  useAwake()
  const [state, setState] = useState<'ready' | 'playing' | 'stopped'>('ready')
  const [round, setRound] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [source, setSource] = useState<Source>('holi')
  const [title, setTitle] = useState('') // the picked song; it stays on the phone and is gone on leaving
  const [note, setNote] = useState('')
  const song = useRef<HTMLAudioElement>(undefined)
  const pick = (file?: File) => {
    if (!file) return
    forget()
    const audio = new Audio(URL.createObjectURL(file))
    audio.loop = true
    audio.onerror = () => { forget(); setTitle(''); setNote('That song would not play. Try another file.') }
    song.current = audio
    setTitle(file.name)
    setNote('')
  }
  const forget = () => {
    if (!song.current) return
    song.current.onerror = null
    song.current.pause()
    URL.revokeObjectURL(song.current.src)
    song.current = undefined
  }

  const quiet = () => { stopMusic(); song.current?.pause() }
  const halt = () => { clearTimeout(timer.current); quiet() }
  const play = () => {
    halt()
    wakeSound()
    if (source === 'holi') startMusic(round, 0.35) // louder than the background music: people are moving
    if (source === 'file') void song.current?.play().catch(() => { halt(); setState('ready'); setNote('That song would not play. Try another file.') })
    setRound(round + 1)
    setState('playing')
    timer.current = setTimeout(() => { quiet(); if (source === 'other') playWhistle(); navigator.vibrate?.([200, 100, 200]); setState('stopped') }, stopAfter())
  }
  useEffect(() => {
    // a timer that runs on while the app is away would stop the music unheard
    const away = () => { if (document.hidden) { halt(); setState('ready') } }
    document.addEventListener('visibilitychange', away)
    return () => { document.removeEventListener('visibilitychange', away); halt(); forget() }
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
      <span>{state === 'ready' ? (source === 'other' ? 'Start your music first, then tap Start. Sit when you hear the whistle.' : 'Set out one chair fewer than the players. Turn your volume up.')
        : state === 'playing' ? (source === 'other' ? 'Listen for the whistle.' : 'The music can stop at any moment.')
        : 'Who is left standing is out. Take a chair away.'}</span>
      {state === 'stopped' && still.length > 1 && (
        <div className="out" role="group" aria-label="Who is out?">
          <span>Tap who is out:</span>
          {still.map(n => <button key={n} onClick={() => { setOut([...out, n]); setState('ready') }}>{n}</button>)}
        </div>
      )}
      {state === 'playing'
        ? <button onClick={() => { halt(); setState('ready') }}>Cancel</button>
        : <button className="main" onClick={play} disabled={source === 'file' && !title}>{state === 'stopped' ? 'Next round' : source === 'other' ? 'Start' : 'Start the music'}</button>}
      {note && <span role="status">{note}</span>}
    </section>
    {state !== 'playing' && (
      <section className="card">
        <span>Music</span>
        <div className="choices" role="group" aria-label="Music">
          {SOURCES.map(([id, label]) => <button key={id} aria-pressed={source === id} onClick={() => { setSource(id); setNote('') }}>{label}</button>)}
        </div>
        {source === 'file' && (
          <>
            <label htmlFor="chair-song">{title ? `Playing: ${title}` : 'Choose a song saved on this phone'}</label>
            <input id="chair-song" type="file" accept="audio/*" onChange={e => pick(e.target.files?.[0])} />
          </>
        )}
        {source === 'other' && <span>Play music in another app or on a speaker. You pause it yourself when the whistle blows.</span>}
        <label htmlFor="chair-names">Players, one on each line (optional)</label>
        <textarea id="chair-names" rows={6} value={saved.chairs} onChange={e => { save({ chairs: e.target.value }); setOut([]) }} />
        {all.length > 1 && <span>{still.length} still in{out.length ? `. Out: ${out.join(', ')}` : ''}</span>}
      </section>
    )}
    </>
  )
}
