import type { Saved } from '../lib/store'
import { COLOURS } from '../lib/teams'

type Props = { saved: Saved; save: (part: Partial<Saved>) => void }

export function Scoreboard({ saved, save }: Props) {
  const { teams, turn } = saved
  const set = (count: number) => save({ teams: COLOURS.slice(0, count).map(name => ({ name, score: 0 })), turn: 0 })
  if (!teams.length) return (
    <section className="card">
      <strong>Play in teams?</strong>
      <span>Holi keeps the score and says whose turn it is.</span>
      <div className="choices">{[2, 3, 4].map(n => <button key={n} onClick={() => set(n)}>{n} teams</button>)}</div>
    </section>
  )
  const best = Math.max(...teams.map(t => t.score))
  return (
    <section className="card">
      <strong>Scores</strong>
      {teams.map((t, i) => (
        <div className="score" key={i}>
          <input aria-label={`Name of team ${i + 1}`} maxLength={20} value={t.name}
            onChange={e => save({ teams: teams.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
          <b>{t.score}</b>
          <small>{i === turn ? 'Plays next' : best > 0 && t.score === best ? 'Leading' : ''}</small>
        </div>
      ))}
      <button onClick={() => { if (confirm('End the team game? The scores will be cleared.')) save({ teams: [], turn: 0 }) }}>End team game</button>
    </section>
  )
}
