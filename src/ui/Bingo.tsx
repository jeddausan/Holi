import { Icon } from './icons'
import { allowMotion, shakeDetector } from '../lib/shake'
import { useEffect, useRef, useState } from 'react'
import { cardFor, cleanCode, LETTERS, letterFor } from '../lib/bingo'
import { callLine, winLine } from '../lib/call'
import { balance, BETS, potOf, winPot, prize, roundBet } from '../lib/coins'
import { patternById, winningCells, type Pattern, toGo } from '../lib/patterns'
import { type Room, champions, closest, FACES } from '../lib/room'
import { hushMusic } from '../lib/music'
import { playBeep, playDraw, playFanfare, SHAKE, wakeSound } from '../lib/sound'
import type { Saved } from '../lib/store'
import { useAwake } from './hooks'
import { Fireworks } from './Midnight'
import type { Game } from './useRoom'
import { QrScreen } from './QrScreen'
import { shareLink } from '../lib/share'

type Props = { game: Game; saved: Saved; save: (part: Partial<Saved>) => void; invite?: string }

function say(text: string) {
  if (!('speechSynthesis' in window)) return
  hushMusic()
  speechSynthesis.cancel()
  const words = new SpeechSynthesisUtterance(text)
  words.lang = 'en-US'
  words.rate = 0.9
  speechSynthesis.speak(words)
}

/** A small picture and one sentence: what wins this round. */
function HowToWin({ pattern }: { pattern: Pattern }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (pattern.masks.length === 1) return
    const id = setInterval(() => setShown(n => n + 1), 1200) // show the other ways in turn
    return () => clearInterval(id)
  }, [pattern])
  const lit = pattern.masks[shown % pattern.masks.length]
  return (
    <div className="how">
      <div className="mini" aria-hidden="true">{Array.from({ length: 25 }, (_, i) => <i key={i} className={lit.includes(i) ? 'on' : ''} />)}</div>
      <p><strong>This round: {pattern.name}</strong></p>
    </div>
  )
}

/** `lit` holds tapped numbers, `hint` drawn ones; `win` holds squares (row * 5 + column) to ring. */
function Grid({ card, lit, hint, win, toggle }: { card: number[][]; lit: number[]; hint?: number[]; win?: number[]; toggle?: (n: number) => void }) {
  return (
    <div className="bingo">
      {LETTERS.map(l => <b key={l}>{l}</b>)}
      {[0, 1, 2, 3, 4].flatMap(r => card.map((col, c) => {
        const n = col[r]
        const on = n === 0 || lit.includes(n)
        const waiting = !on && !!hint?.includes(n) // drawn, but the player has not tapped it yet
        return (
          <button key={`${c}-${r}`} className={(on ? 'on' : '') + (waiting ? ' hint' : '') + (win?.includes(r * 5 + c) ? ' win' : '')}
            aria-label={waiting ? `${n}, drawn, tap it` : undefined}
            disabled={!toggle || n === 0} aria-pressed={on} onClick={() => toggle?.(n)}>
            {n === 0 ? '★' : n}
          </button>
        )
      }))}
    </div>
  )
}

export function Bingo({ game, saved, save, invite }: Props) {
  useAwake()
  useEffect(() => { window.speechSynthesis?.getVoices() }, [])
  const { room, me, note } = game
  if (invite && invite !== game.code) return <Enter game={game} saved={saved} save={save} invite={invite} />
  if (!room || !me) {
    if (game.status !== 'idle') return (
      <section className="card center">
        <strong>Connecting…</strong>
        {note && <p role="status">{note}</p>}
        <button onClick={game.leave}>Cancel</button>
      </section>
    )
    return <Enter game={game} saved={saved} save={save} invite={invite} />
  }
  return <Table game={game} saved={saved} save={save} room={room} />
}

/** Name, then make a room or join one. */
function Enter({ game, saved, save, invite }: Props) {
  const [code, setCode] = useState('')
  const name = saved.name.trim()
  const busy = game.status === 'connecting'
  const joinCode = invite || code
  return (
    <div className="enter">
      <section className="card">
        <label htmlFor="name">Your name</label>
        <input id="name" maxLength={20} autoComplete="nickname" value={saved.name} onChange={e => save({ name: e.target.value })} />
      </section>
      <section className="card">
        {!invite && <><label htmlFor="join">Join with a game code</label>
          <input id="join" autoCapitalize="characters" value={code} onChange={e => setCode(cleanCode(e.target.value))} /></>}
        {invite && <strong>Game {invite}</strong>}
        <button className="main" disabled={!name || !joinCode || busy} onClick={() => { game.join(joinCode, name); location.hash = 'bingo' }}>
          {busy ? 'Connecting…' : 'Join game'}
        </button>
        {!name && <span>Type your name first.</span>}
        {game.note && <p role="status" className="bad">{game.note}</p>}
      </section>
      {!invite && (
        <section className="card">
          <button disabled={!name || busy} onClick={() => game.create(name)}>Create a game</button>
        </section>
      )}
    </div>
  )
}

const AUTO_PAUSE = 4000

function Table({ game, saved, save, room }: Props & { room: Room }) {
  const me = game.me!
  const host = room.caller === me.seat
  const pattern = patternById(room.pattern) ?? patternById('line')!
  const choices = game.offers
  const [picking, setPicking] = useState(false)
  const [invite, setInvite] = useState(false)
  const [seen, setSeen] = useState('') // the winners already closed on this phone
  const [copied, setCopied] = useState('')
  // A new number stays hidden while the drum shakes, on every phone.
  const [shown, setShown] = useState(room.called.length)
  const rolling = room.called.length === shown + 1
  const called = room.called.slice(0, shown)
  const last = called.at(-1)
  useEffect(() => {
    if (room.called.length !== shown + 1) { setShown(room.called.length); return }
    const id = setTimeout(() => setShown(room.called.length), SHAKE)
    return () => clearTimeout(id)
  }, [room.called.length])
  const [auto, setAuto] = useState(false)
  // 3, 2, 1 on every phone as a round begins
  const [count, setCount] = useState(0)
  const before = useRef(room.phase)
  useEffect(() => {
    const began = before.current === 'lobby' && room.phase === 'playing'
    before.current = room.phase
    if (began) setCount(3)
  }, [room.phase])
  useEffect(() => {
    if (!count) return
    if (host && saved.sounds) playBeep(count === 1)
    const id = setTimeout(() => setCount(count - 1), 800)
    return () => clearTimeout(id)
  }, [count])
  const draw = () => {
    if (saved.sounds) { hushMusic(); playDraw() }
    game.send({ type: 'draw' })
  }
  // Shake to draw: the latest state is read through a ref, so the listener is added only once.
  const [shaking, setShaking] = useState(false)
  const shaken = useRef(() => {})
  shaken.current = () => {
    if (!host || room.phase !== 'playing' || count || rolling || room.called.length === 75 || game.status !== 'on') return
    navigator.vibrate?.(60)
    draw()
  }
  useEffect(() => {
    if (!shaking) return
    const feel = shakeDetector()
    const move = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity
      if (a && feel({ x: a.x ?? 0, y: a.y ?? 0, z: a.z ?? 0, t: e.timeStamp })) shaken.current()
    }
    addEventListener('devicemotion', move)
    return () => removeEventListener('devicemotion', move)
  }, [shaking])
  const toggleShake = async () => {
    if (shaking) return setShaking(false)
    const allowed = await allowMotion()
    setShaking(allowed)
  }
  // Auto: the next number comes a few seconds after the last one is out, until someone wins.
  const going = auto && host && room.phase === 'playing' && room.called.length < 75
  useEffect(() => { if (auto && !going) setAuto(false) }, [going])
  useEffect(() => {
    if (!going || count || rolling || game.status !== 'on') return
    const id = setTimeout(draw, AUTO_PAUSE)
    return () => clearTimeout(id)
  }, [going, count, rolling, shown, game.status, saved.sounds])
  const nameOf = (seat: number) => room.players.find(p => p.seat === seat)?.name ?? ''

  const card = me.card === null ? null : cardFor(room.code, me.card)
  const marks = me.marks ?? []
  const tap = (n: number) => game.send({ type: 'mark', number: n })

  const left = card && room.phase === 'playing' && me.staked ? toGo(card, marks, room.pattern) : 99
  useEffect(() => { if (left === 1) navigator.vibrate?.([80, 60, 80]) }, [left === 1])
  const iWon = room.winners.some(w => w.seat === me.seat)
  useEffect(() => {
    if (!room.winners.length || !saved.sounds || !(host || iWon)) return
    hushMusic()
    playFanfare()
    if (iWon) navigator.vibrate?.([200, 100, 200, 100, 400])
  }, [room.winners.length])
  const winnersKey = room.winners.map(w => `${room.round}-${w.seat}`).join()
  const showWinner = room.phase === 'won' && seen !== winnersKey

  // Only the host's phone talks, so a room full of phones does not shout at once.
  const spoken = useRef(shown)
  useEffect(() => {
    if (host && saved.voice && shown === spoken.current + 1 && last) say(callLine(last))
    spoken.current = shown
  }, [shown])
  useEffect(() => {
    if (host && saved.voice && room.winners.length) say(winLine(room.winners.map(w => w.name)))
  }, [room.winners.length])
  useEffect(() => { setPicking(false) }, [room.round])

  // Reactions float up on every phone. One already there when the screen opens is not replayed.
  const [floating, setFloating] = useState<NonNullable<Room['cheer']>[]>([])
  const cheered = useRef(room.cheer?.id ?? 0)
  useEffect(() => {
    const c = room.cheer
    if (c && c.id !== cheered.current) setFloating(f => [...f.slice(-11), c])
    cheered.current = c?.id ?? 0
  }, [room.cheer?.id])
  const faces = (
    <div className="faces" role="group" aria-label="React">
      {FACES.map((f, i) => <button key={f} aria-label={`React ${f}`} onClick={() => game.send({ type: 'react', face: i })}>{f}</button>)}
    </div>
  )
  const close = closest(room)

  const link = `${location.href.split('#')[0]}#card/${room.code}`
  const share = async () => {
    const how = await shareLink('Holi Bingo', link)
    if (how === 'copied') setCopied('Link copied. Send it to the players.')
    if (how === 'failed') setCopied(`Could not share. Players can type ${room.code}.`)
  }
  const leave = () => {
    const warn = game.hosted ? 'Leave? Your phone runs this game, so it ends for everyone.' : 'Leave this game?'
    if (confirm(warn)) game.leave()
  }
  const choosing = room.phase === 'lobby' && (card === null || picking)
  // ask for three cards whenever a choice starts, and again after a reconnection
  useEffect(() => { if (choosing && game.status === 'on') game.offer() }, [choosing, room.round, game.status])
  const takenBySomeone = room.players.map(p => p.card)
  // choosing a card happens far down the page, so come back up once it is chosen or a round starts
  const lobby = room.phase === 'lobby'
  useEffect(() => { window.scrollTo(0, 0) }, [choosing, lobby])

  return (
    <>
      {game.status !== 'on' && <p className="card b-wide bad" role="status">{game.note || 'Connecting…'}</p>}
      {game.status === 'on' && game.note && <p className="card b-wide bad" role="status">{game.note}</p>}
      {host && room.asking !== null && (
        <section className="card b-wide ask" role="alert">
          <strong>{nameOf(room.asking)} wants to be the host</strong>
          <div className="row2">
            <button onClick={() => game.send({ type: 'answer', accept: false })}>Keep hosting</button>
            <button className="main" onClick={() => game.send({ type: 'answer', accept: true })}>Hand over</button>
          </div>
        </section>
      )}

      <div className="side" onPointerUp={wakeSound}>
      <section className="card b-code">
        <HowToWin key={room.pattern} pattern={pattern} />
        <strong className={room.golden ? 'pot golden' : 'pot'}>{room.golden ? 'Golden round! ' : ''}{room.phase === 'lobby' ? (room.golden ? 'Winner gets double' : `You have ${me.coins} coins`) : `Pot: ${winPot(room)} coins`}</strong>
        {close.length
          ? <span className="close" role="status">{close.slice(0, 3).map(p => `${p.seat === me.seat ? 'You need' : `${p.name} needs`} ${p.need}`).join(' · ')}{close.length > 3 ? ` · +${close.length - 3} more` : ''}</span>
          : <span>Round {room.round} · Game {room.code} · Host: {host ? 'you' : nameOf(room.caller)}</span>}
      </section>

      {room.phase !== 'lobby' && (
        <section className="card center b-ball">
          <div aria-live="assertive">
            {rolling ? <div className="ball rolling" aria-label="Drawing"><i /><i /><i /></div>
              : <div className="ball" key={last}>{last ? <><small>{letterFor(last)}</small>{last}</> : '?'}</div>}
          </div>
          {host && room.phase === 'playing' && (
            <div className="draws">
              <button className="main" onClick={draw} disabled={!!count || rolling || room.called.length === 75}>
                {rolling ? 'Shaking…' : room.called.length === 75 ? 'All drawn' : 'Draw'}
              </button>
              <button aria-pressed={auto} disabled={room.called.length === 75}
                onClick={() => { if (!auto && !rolling) draw(); setAuto(!auto) }}>Auto</button>
            </div>
          )}
          {host && room.phase === 'won' &&
            <button className="main" onClick={() => game.send({ type: 'next' })}>Next round</button>}
          {!host && !last && <span>Waiting for the host to draw.</span>}
          <div className="tally">
            <span>{shown} of 75<span className="wide-only"> drawn</span></span>
            {host && (
              <span className="sounds">
                <button aria-pressed={shaking} aria-label="Shake to draw" onClick={toggleShake}>
                  <Icon name="shake" />
                </button>
                <button aria-pressed={saved.sounds} aria-label="Drum sound" onClick={() => { save({ sounds: !saved.sounds }); if (!saved.sounds) playDraw() }}>
                  <Icon name="drum" />
                </button>
                <button aria-pressed={saved.voice} aria-label="Read aloud" onClick={() => { save({ voice: !saved.voice }); if (!saved.voice) say('Voice on') }}>
                  <Icon name="speaker" />
                </button>
              </span>
            )}
          </div>
        </section>
      )}

      {room.phase === 'lobby' && (
        <section className="card b-start">
          <strong>Everyone bets {roundBet(room)} coins</strong>
          {host && (
            <div className="choices bets" role="group" aria-label="Bet for everyone">
              {BETS.map(n => <button key={n} aria-pressed={roundBet(room) === n} disabled={roundBet({ ...room, bet: n }) !== n} onClick={() => game.send({ type: 'bet', amount: n })}>{n}</button>)}
            </div>
          )}
          {roundBet(room) < room.bet && <span>The bet is lower this round because someone is short of coins.</span>}
          {host
            ? <button className="main" disabled={room.players.some(p => p.online && p.card === null)} onClick={() => game.send({ type: 'start' })}>Start the game</button>
            : <p>Waiting for {nameOf(room.caller)} to start.</p>}
          {room.players.some(p => p.online && p.card === null) && <span>Waiting for everyone to choose a card.</span>}
        </section>
      )}

      <section className="card b-players">
        <strong>Players ({room.players.filter(p => p.online).length}) · coins</strong>
        <ul>
          {[...room.players].sort((a, b) => balance(room, b.seat) - balance(room, a.seat)).map(p => (
            <li key={p.seat} className={p.online ? '' : 'away'}>
              <span>{p.name}{p.seat === me.seat ? ' (you)' : ''}</span>
              <span className="purse"><b>{balance(room, p.seat)}</b><small>{!p.online ? 'Away' : p.seat === room.caller ? 'Host' : p.card ? 'Ready' : 'Choosing'}</small></span>
            </li>
          ))}
        </ul>
        <span>Play coins have no money value. They cannot be bought or cashed.</span>
        {!host && (
          <button disabled={room.asking !== null} onClick={() => game.send({ type: 'ask' })}>
            {room.asking === me.seat ? 'Asked. Waiting for the host…' : room.asking !== null ? `${nameOf(room.asking)} is asking to be host` : 'Ask to be the host'}
          </button>
        )}
      </section>

      {!!room.past?.length && (
        <section className="card b-past">
          <strong>Winners</strong>
          <span className="pot">Champion: {champions(room.past)!.names.join(' & ')} ({champions(room.past)!.wins} {champions(room.past)!.wins === 1 ? 'win' : 'wins'})</span>
          <ul>
            {[...room.past].reverse().map(p => (
              <li key={p.round}><span>Round {p.round} · {patternById(p.pattern)?.name ?? 'Bingo'}</span><b>{p.winners.map(w => w.name).join(' & ')}</b></li>
            ))}
          </ul>
        </section>
      )}

      <section className="card center b-invite">
        <span>Invite more players</span>
        <button onClick={() => setInvite(true)}>Show QR code to join</button>
        <button onClick={share}>Send link</button>
        {copied && <p role="status">{copied}</p>}
      </section>
      <button className="b-leave" onClick={leave}>Leave game</button>

      </div>
      {choosing ? (
        <div className="b-wide picks-wrap">
          <div className="picks">
            {choices.map(n => (
              <section className="card center" key={n}>
                <span>Card {n}</span>
                <Grid card={cardFor(room.code, n)} lit={[]} />
                <button className="main" aria-label={`Choose card ${n}`} disabled={takenBySomeone.includes(n) && n !== me.card}
                  onClick={() => { game.send({ type: 'choose', card: n }); setPicking(false) }}>Choose</button>
              </section>
            ))}
            <div className="picks-more">
              <button onClick={game.offer}>Show 3 other cards</button>
            </div>
          </div>
        </div>
      ) : card ? (
        <section className="card center b-mine">
          {left === 1 && <strong className="one-left" role="status">One number to go!</strong>}
          <div className="mine-top">
            <span>Card {me.card}</span>
            {room.phase === 'lobby' && <button onClick={() => setPicking(true)}>Change card</button>}
            {faces}
          </div>
          <Grid card={card} lit={marks} hint={room.phase === 'playing' ? called : undefined} toggle={room.phase === 'lobby' ? undefined : tap} />
          {room.phase !== 'lobby' && !me.staked && <span>You were away when this round started. You are in the next one.</span>}
        </section>
      ) : (
        <section className="card center b-mine"><p>This round has started. You choose a card for the next one.</p></section>
      )}

      {room.phase !== 'lobby' && (
        <section className="card board" aria-label="Drawn numbers">
          {LETTERS.map((l, i) => (
            <div key={l}>
              <b>{l}</b>
              {Array.from({ length: 15 }, (_, j) => i * 15 + j + 1).map(n =>
                <i key={n} className={called.includes(n) ? 'on' : ''}>{n}</i>)}
            </div>
          ))}
        </section>
      )}

      {!!count && (
        <div className="overlay stage countdown" role="status">
          <span>{room.golden ? 'Golden round! Winner gets double' : 'Get ready'}</span>
          <strong key={count}>{count}</strong>
        </div>
      )}
      {invite && (
        <QrScreen heading="Point your camera here to join" link={link} close={() => setInvite(false)}>
          <strong className="code">{room.code}</strong>
        </QrScreen>
      )}
      {showWinner && (
        <div className="overlay stage" role="dialog" aria-modal="true" aria-label="Winner">
          <Fireworks />
          <span>Bingo! {pattern.name}</span>
          <strong>{room.winners.map(w => (w.seat === me.seat ? 'You win!' : w.name)).join(' & ')}</strong>
          <p className="pot">{room.winners.map(w => `${w.name} +${prize(room, w.seat)}`).join(' · ')} coins</p>
          {room.winners.map(w => {
            const theirs = cardFor(room.code, w.card)
            return (
              <section className="card center" key={w.seat}>
                <span>{w.name} · card {w.card}</span>
                <Grid card={theirs} lit={room.called} win={winningCells(theirs, room.called, room.pattern) ?? []} />
              </section>
            )
          })}
          {faces}
          <button className="main" autoFocus onClick={() => setSeen(winnersKey)}>Close</button>
        </div>
      )}
      <div className="floaters" aria-hidden="true">
        {floating.map(c => (
          <span key={c.id} style={{ left: `${8 + (c.id * 37) % 72}%` }} onAnimationEnd={() => setFloating(f => f.filter(x => x.id !== c.id))}>
            {FACES[c.face]}<small>{nameOf(c.seat)}</small>
          </span>
        ))}
      </div>
    </>
  )
}
