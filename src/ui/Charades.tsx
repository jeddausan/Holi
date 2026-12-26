import { useEffect, useRef, useState } from 'react'
import { DECKS } from '../lib/charades'
import { secondsLeft } from '../lib/countdown'
import { shuffle } from '../lib/random'
import { allowMotion } from '../lib/shake'
import { tiltDetector } from '../lib/tilt'
import type { Saved } from '../lib/store'
import { addPoints, nextTurn } from '../lib/teams'
import { useAwake, useNow } from './hooks'
import { Icon, SantaHat, type IconName } from './icons'
import { Scoreboard } from './Teams'

const ICONS: Record<string, IconName> = { 'Christmas and New Year': 'tree', Animals: 'paw', Actions: 'mask', Food: 'cake', Pinoy: 'star' }

type Round = { words: string[]; at: number; start: number; end: number; right: string[] }

export function Charades({ saved, save }: { saved: Saved; save: (part: Partial<Saved>) => void }) {
  const { teams, turn } = saved
  const team = teams[turn]
  useAwake()
  const now = useNow().getTime()
  const [round, setRound] = useState<Round | null>(null)

  const [tilting, setTilting] = useState(false)
  const play = (deck: string) => {
    void allowMotion().then(setTilting) // asked from the tap, as an iPhone requires
    const start = Date.now() + 3000
    setRound({ words: shuffle(DECKS[deck]), at: 0, start, end: start + 60_000, right: [] })
  }

  // tipping the phone answers, so nobody has to find a button on their forehead
  const tipped = useRef((_: boolean) => {})
  const live = !!round && now >= round.start && !!round.words[round.at] && !!secondsLeft(round.end, now)
  useEffect(() => {
    if (!live || !tilting) return
    const feel = tiltDetector()
    // an iPhone reports gravity the other way round
    const sign = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? -1 : 1
    const move = (e: DeviceMotionEvent) => {
      const z = e.accelerationIncludingGravity?.z
      const said = z == null ? null : feel(z * sign)
      if (said) { navigator.vibrate?.(said === 'correct' ? 60 : [30, 40, 30]); tipped.current(said === 'correct') }
    }
    addEventListener('devicemotion', move)
    return () => removeEventListener('devicemotion', move)
  }, [live, tilting])

  if (!round) return (
    <>
      <p>{team ? `${team.name || `Team ${turn + 1}`}, your turn. ` : ''}Hold the phone on your forehead. Friends act or describe the word. You have 60 seconds.</p>
      <nav>
        {Object.entries(DECKS).map(([name, words]) =>
          <button key={name} className="card tile" onClick={() => play(name)}>
            <span className="badge"><Icon name={ICONS[name]} /></span>
            <span><strong>{name}</strong><span>{words.length} words</span></span>
            <i aria-hidden="true">›</i>
          </button>)}
      </nav>
      <Scoreboard saved={saved} save={save} />
    </>
  )

  if (now < round.start) return <div className="stage play"><strong>{secondsLeft(round.start, now, 3) || 1}</strong><span>Get ready</span></div>

  const word = round.words[round.at]
  if (!word || !secondsLeft(round.end, now)) return (
    <section className="card center result">
      <strong className="code">{round.right.length}</strong>
      <span>correct</span>
      {round.right.length > 0 && <p>{round.right.join(', ')}</p>}
      <button className="main" onClick={() => {
        if (team) save({ teams: addPoints(teams, turn, round.right.length), turn: nextTurn(turn, teams.length) })
        setRound(null)
      }}>{team ? `Add ${round.right.length} to ${team.name || `Team ${turn + 1}`}` : 'Play again'}</button>
    </section>
  )

  const answer = (right: boolean) =>
    setRound({ ...round, at: round.at + 1, right: right ? [...round.right, word] : round.right })
  tipped.current = answer
  return (
    <div className="stage play">
      <button className="stop" onClick={() => setRound(null)}>Stop</button>
      <div className="hatted timer"><SantaHat />{secondsLeft(round.end, now)}</div>
      <strong key={word}>{word}</strong>
      {tilting && <span>Tip forward for correct, back to skip.</span>}
      <div className="row">
        <button onClick={() => answer(false)}>Skip</button>
        <button className="main" onClick={() => answer(true)}>Correct</button>
      </div>
    </div>
  )
}
