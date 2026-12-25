import { useState } from 'react'
import { DECKS } from '../lib/charades'
import { secondsLeft } from '../lib/countdown'
import { shuffle } from '../lib/random'
import type { Saved } from '../lib/store'
import { addPoints, nextTurn } from '../lib/teams'
import { useAwake, useNow } from './hooks'
import { Icon, SantaHat, type IconName } from './icons'
import { Scoreboard } from './Teams'

const ICONS: Record<string, IconName> = { 'Christmas and New Year': 'tree', Animals: 'paw', Actions: 'mask', Food: 'cake' }

type Round = { words: string[]; at: number; start: number; end: number; right: string[] }

export function Charades({ saved, save }: { saved: Saved; save: (part: Partial<Saved>) => void }) {
  const { teams, turn } = saved
  const team = teams[turn]
  useAwake()
  const now = useNow().getTime()
  const [round, setRound] = useState<Round | null>(null)

  const play = (deck: string) => {
    const start = Date.now() + 3000
    setRound({ words: shuffle(DECKS[deck]), at: 0, start, end: start + 60_000, right: [] })
  }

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

  if (now < round.start) return <div className="stage"><strong>{secondsLeft(round.start, now, 3) || 1}</strong><span>Get ready</span></div>

  const word = round.words[round.at]
  if (!word || !secondsLeft(round.end, now)) return (
    <section className="card center">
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
  return (
    <div className="stage">
      <div className="hatted timer"><SantaHat />{secondsLeft(round.end, now)}</div>
      <strong key={word}>{word}</strong>
      <div className="row">
        <button onClick={() => answer(false)}>Skip</button>
        <button className="main" onClick={() => answer(true)}>Correct</button>
      </div>
    </div>
  )
}
