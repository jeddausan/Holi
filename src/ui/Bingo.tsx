import { useEffect, useState } from 'react'
import { baseCode, cardChoices, cardFor, cleanCode, drawOrder, isCardNumber, hasBingo, LETTERS, letterFor, PATTERNS, patternOf, winningNumbers, withPattern, type Pattern } from '../lib/bingo'
import { addWinner, type Saved } from '../lib/store'
import { useAwake } from './hooks'
import { Fireworks } from './Midnight'
import { Qr } from './Qr'

type Props = { saved: Saved; save: (part: Partial<Saved>) => void }

const newCode = () => cleanCode(Math.random().toString(36).slice(2, 6).padEnd(4, 'X'))

function say(text: string) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const words = new SpeechSynthesisUtterance(text)
  words.lang = 'en-US'
  words.rate = 0.9
  speechSynthesis.speak(words)
}

/** A small picture and one sentence: what a player needs to win this game. */
function HowToWin({ pattern }: { pattern: Pattern }) {
  const lit = (i: number) => {
    const r = Math.floor(i / 5), c = i % 5
    return pattern === 'full' || (pattern === 'line' ? r === 2 : r % 4 === 0 && c % 4 === 0)
  }
  return (
    <div className="how">
      <div className="mini" aria-hidden="true">{Array.from({ length: 25 }, (_, i) => <i key={i} className={lit(i) ? 'on' : ''} />)}</div>
      <p><strong>How to win: {PATTERNS[pattern].name.toLowerCase()}</strong>{PATTERNS[pattern].how}</p>
    </div>
  )
}

function Grid({ card, lit, toggle }: { card: number[][]; lit: number[]; toggle?: (n: number) => void }) {
  return (
    <div className="bingo">
      {LETTERS.map(l => <b key={l}>{l}</b>)}
      {[0, 1, 2, 3, 4].flatMap(r => card.map((col, c) => {
        const n = col[r]
        const on = n === 0 || lit.includes(n)
        return (
          <button key={`${c}-${r}`} className={on ? 'on' : ''} disabled={!toggle || n === 0}
            aria-pressed={on} onClick={() => toggle?.(n)}>
            {n === 0 ? '★' : n}
          </button>
        )
      }))}
    </div>
  )
}

export function Host({ saved, save }: Props) {
  useAwake()
  const [check, setCheck] = useState('')
  const [join, setJoin] = useState('')
  const [copied, setCopied] = useState('')
  const [name, setName] = useState('')
  const [announced, setAnnounced] = useState<string | null>(null)
  const [qr, setQr] = useState(false)
  const { game, order, called, voice, winners } = saved
  const pattern = patternOf(game)
  const last = called.at(-1)

  const start = () => {
    if (called.length && !confirm('Start a new game? The called numbers will be cleared, and players need the new link.')) return
    save({ game: withPattern(newCode(), pattern), order: drawOrder(), called: [], winners: [] })
    setCheck(''); setCopied(''); setName('')
  }
  useEffect(() => { if (!game || order.length !== 75) start() }, [])

  const next = () => {
    const n = order.find(n => !called.includes(n))
    if (!n) return
    save({ called: [...called, n] })
    if (voice) say(`${letterFor(n)}. ${n}`)
  }
  const link = `${location.href.split('#')[0]}#card/${game}`
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Holi Bingo', url: link })
      else { await navigator.clipboard.writeText(link); setCopied('Link copied. Send it to the players.') }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setCopied(`Could not share. Players can open Bingo and type ${game}.`)
    }
  }
  const number = Number(check)
  const checked = isCardNumber(number) ? cardFor(game, number) : null
  const won = checked ? winningNumbers(checked, called, pattern) : null
  const announce = () => {
    const who = name.trim() || `Card ${number}`
    save({ winners: addWinner(winners, number, name) })
    setAnnounced(who); setCheck(''); setName('')
    if (voice) say(`Bingo! The winner is ${who}`)
  }

  return (
    <>
      <section className="card center b-code">
        <span>Game code</span>
        <strong className="code">{game}</strong>
        <button className="main" onClick={() => setQr(true)}>Show QR code to join</button>
        <button onClick={share}>Send link to players</button>
        <span>Any number of players can join. Each phone gets its own card.</span>
        {copied && <p role="status">{copied}</p>}
      </section>
      <section className="card b-rules">
        <HowToWin pattern={pattern} />
        <div className="choices" role="group" aria-label="Winning pattern">
          {(Object.keys(PATTERNS) as Pattern[]).map(p => (
            <button key={p} aria-pressed={p === pattern} disabled={called.length > 0}
              onClick={() => { save({ game: withPattern(game, p) }); setCopied('') }}>{PATTERNS[p].name}</button>
          ))}
        </div>
        <span>{called.length ? 'Start a new game to change how to win.' : 'Choose this before you send the link.'}</span>
      </section>
      <section className="card center b-ball">
        <div aria-live="assertive">
          <div className="ball" key={last}>{last ? <><small>{letterFor(last)}</small>{last}</> : '?'}</div>
        </div>
        <button className="main" onClick={next} disabled={called.length === 75}>
          {called.length === 75 ? 'All numbers called' : 'Call next number'}
        </button>
        <span>{called.length} of 75 called</span>
        <button aria-pressed={voice} onClick={() => { save({ voice: !voice }); if (!voice) say('Voice on') }}>
          Read numbers aloud: {voice ? 'on' : 'off'}
        </button>
      </section>
      <section className="card board" aria-label="Called numbers">
        {LETTERS.map((l, i) => (
          <div key={l}>
            <b>{l}</b>
            {Array.from({ length: 15 }, (_, j) => i * 15 + j + 1).map(n =>
              <i key={n} className={called.includes(n) ? 'on' : ''}>{n}</i>)}
          </div>
        ))}
      </section>
      <section className="card b-check">
        <label htmlFor="check">Someone shouted Bingo? Type their card number.</label>
        <input id="check" inputMode="numeric" maxLength={5} value={check} onChange={e => setCheck(e.target.value)} />
        {checked && (
          <>
            <p role="status" className={won ? 'good' : 'bad'}>
              {won ? `Bingo! Card ${number} wins.` : `Not yet. Card ${number} does not have ${PATTERNS[pattern].name.toLowerCase()}.`}
            </p>
            <Grid card={checked} lit={won ?? called} />
            {won && (
              <>
                <label htmlFor="winner">Winner's name (you can leave this empty)</label>
                <input id="winner" maxLength={30} value={name} onChange={e => setName(e.target.value)} />
                <button className="main" onClick={announce}>Announce winner</button>
              </>
            )}
          </>
        )}
      </section>
      {winners.length > 0 && (
        <section className="card b-winners">
          <strong>Winners this game</strong>
          <ol>{winners.map(w => <li key={w.card}>{w.name || 'No name'} · card {w.card}</li>)}</ol>
        </section>
      )}
      <section className="card b-join">
        <label htmlFor="join">Joining another game? Type its code.</label>
        <input id="join" autoCapitalize="characters" value={join} onChange={e => setJoin(cleanCode(e.target.value))} />
        <button disabled={!join} onClick={() => { location.hash = `card/${join}` }}>Get my card</button>
      </section>
      <button className="b-new" onClick={start}>New game</button>
      {qr && (
        <div className="overlay stage" role="dialog" aria-modal="true" aria-label="QR code">
          <span>Point your camera here to join</span>
          <Qr text={link} />
          <strong className="code">{game}</strong>
          <button className="main" autoFocus onClick={() => setQr(false)}>Done</button>
        </div>
      )}
      {announced && (
        <div className="overlay stage" role="dialog" aria-modal="true" aria-label="Winner">
          <Fireworks />
          <span>Bingo! We have a winner</span>
          <strong>{announced}</strong>
          <span>Show this screen to everyone.</span>
          <button className="main" autoFocus onClick={() => setAnnounced(null)}>Keep playing</button>
        </div>
      )}
    </>
  )
}

export function Player({ code, saved, save }: Props & { code: string }) {
  useAwake()
  const [choices, setChoices] = useState(() => cardChoices(3))
  const base = baseCode(code)
  const pattern = patternOf(code)
  const number = saved.cards[base]
  const key = `${base}-${number}`
  const marks = saved.marks[key] ?? []
  const choose = (n: number) => { save({ cards: { ...saved.cards, [base]: n } }); scrollTo(0, 0) }
  const change = () => {
    const { [base]: _, ...cards } = saved.cards
    save({ cards })
    setChoices(cardChoices(3))
  }
  if (number === undefined) return (
    <>
      <p className="center">Game {code}. Choose your card before the first number is called.</p>
      <div className="picks">
        {choices.map(n => (
          <section className="card center" key={n}>
            <span>Card {n}</span>
            <Grid card={cardFor(code, n)} lit={[]} />
            <button className="main" onClick={() => choose(n)}>Choose card {n}</button>
          </section>
        ))}
      </div>
      <button onClick={() => setChoices(cardChoices(3))}>Show 3 other cards</button>
      <section className="card"><HowToWin pattern={pattern} /></section>
    </>
  )

  const card = cardFor(code, number)
  const toggle = (n: number) => save({
    marks: { ...saved.marks, [key]: marks.includes(n) ? marks.filter(m => m !== n) : [...marks, n] },
  })
  return (
    <>
    <section className="card center">
      <span>Game {code} · your card number</span>
      <strong className="code">{number}</strong>
      <Grid card={card} lit={marks} toggle={toggle} />
      <p role="status" className="good">
        {hasBingo(card, marks, pattern) ? `Shout Bingo! Tell the host: card ${number}. The host will check it.` : ''}
      </p>
      <span>Tap a number when the host calls it.</span>
      {marks.length === 0 && <button onClick={change}>Change card</button>}
    </section>
    <section className="card"><HowToWin pattern={pattern} /></section>
    </>
  )
}
