import { pauseMusic, setTunes, startMusic, stopMusic } from '../lib/music'
import { useEffect, useState } from 'react'
import { countdown } from '../lib/countdown'
import { finishLaunch, needsLaunch } from '../lib/launch'
import { Launch } from './Launch'
import { codeFromHash } from '../lib/bingo'
import { Bingo } from './Bingo'
import { useRoom } from './useRoom'
import { SERVER, useServerRoom } from './useServerRoom'
import { Charades } from './Charades'
import { Gifts, Secret } from './Gifts'
import { Icon, SantaHat, type IconName } from './icons'
import { Snow } from './Snow'
import { Midnight } from './Midnight'
import { Raffle } from './Raffle'
import { Cards } from './Cards'
import { Wall } from './Wall'
import { useWall } from './useWall'
import { Qr } from './Qr'
import type { Theme } from '../lib/theme'
import { useTheme } from './useTheme'
import { Chairs } from './Chairs'
import { Holidays, Wishes } from './Season'
import { Wheel } from './Wheel'
import { useHash, useNow, useSaved } from './hooks'

// Set when the app is built: with a game server, use it; without, the phones connect to each other.
const useGame = SERVER ? useServerRoom : useRoom

export function App() {
  const [page, arg] = useHash()
  const theme = useTheme()
  const [saved, save] = useSaved()
  const game = useGame()
  const party = useWall() // here too, so the wall stays up while other screens are open
  const [launching, setLaunching] = useState(() => needsLaunch(sessionStorage)) // here, so the connection stays while other screens are open
  useEffect(() => setTunes(theme.id), [theme.id]) // before the music below starts
  useMusic(saved.music && page !== 'chairs') // that game starts and stops the music itself
  const code = codeFromHash(arg ?? '')
  const titles: Record<string, string> = { bingo: 'Bingo', card: 'Join Bingo', charades: 'Charades', raffle: 'Raffle', gifts: 'Gift exchange', cards: 'Greeting cards', chairs: 'Musical chairs', wheel: 'Spin the wheel', holidays: 'Holidays', wishes: 'Wishes', wall: 'Party wall', secret: 'Your name draw', midnight: 'Midnight' }
  const title = page === 'card' && !code ? undefined : titles[page]
  return (
    <>
      {launching && <Launch theme={theme} snow={saved.snow && theme.winter} done={() => { finishLaunch(sessionStorage); setLaunching(false) }} />}
      {saved.snow && theme.winter && <Snow />}
      <header inert={launching}>
        {title ? <a className="back" href="#">‹ Home</a> : <span />}
        <h1>{title ?? <><Icon name={theme.icon} /> Holi</>}</h1>
        <div className="toggles">
          <button className="toggle" aria-pressed={saved.music} aria-label="Music" disabled={page === 'chairs'}
            onClick={() => { if (!saved.music) startMusic(); save({ music: !saved.music }) }}><Icon name="music" /></button>
          {theme.winter && <button className="toggle" aria-pressed={saved.snow} aria-label="Falling snow"
            onClick={() => save({ snow: !saved.snow })}><Icon name="snowflake" /></button>}
        </div>
      </header>
      <main inert={launching} data-page={title ? page : 'home'}>
        {page === 'bingo' ? <Bingo game={game} saved={saved} save={save} />
          : page === 'card' && code ? <Bingo game={game} saved={saved} save={save} invite={code} />
          : page === 'charades' ? <Charades saved={saved} save={save} />
          : page === 'chairs' ? <Chairs saved={saved} save={save} />
          : page === 'wheel' ? <Wheel saved={saved} save={save} />
          : page === 'holidays' ? <Holidays />
          : page === 'wishes' ? <Wishes saved={saved} save={save} />
          : page === 'wall' ? <Wall party={party} saved={saved} save={save} invite={codeFromHash(arg ?? '') || undefined} />
          : page === 'cards' ? <Cards saved={saved} save={save} />
          : page === 'gifts' ? <Gifts saved={saved} save={save} />
          : page === 'secret' ? <Secret key={arg} code={arg ?? ''} />
          : page === 'raffle' ? <Raffle saved={saved} save={save} />
          : page === 'midnight' ? <Midnight wishes={saved.wishes} posts={party.wall?.posts} />
          : <Home theme={theme} />}
      </main>
    </>
  )
}

/** Phones only let sound start from a tap, so the music begins with the first one. It rests while the app is out of sight. */
function useMusic(on: boolean) {
  useEffect(() => {
    if (!on) return stopMusic()
    const begin = () => { if (!document.hidden) startMusic() }
    const see = () => { if (document.hidden) pauseMusic(); else startMusic() }
    addEventListener('pointerup', begin)
    addEventListener('keydown', begin)
    document.addEventListener('visibilitychange', see)
    return () => {
      removeEventListener('pointerup', begin)
      removeEventListener('keydown', begin)
      document.removeEventListener('visibilitychange', see)
    }
  }, [on])
}

function Home({ theme }: { theme: Theme }) {
  const [sharing, setSharing] = useState(false)
  const c = countdown(useNow())
  const units = [['days', c.days], ['hours', c.hours], ['min', c.minutes], ['sec', c.seconds]] as const
  return (
    <>
      <a className="card clock" href="#midnight">
        {theme.winter && <SantaHat />}
        {c.newYear ? <strong className="greeting">Happy New Year {c.year}!</strong> : (
          <>
            <span className="eyebrow">Counting down to {c.year}</span>
            <span className="units">
              {units.map(([label, n]) => (
                <span key={label}><b>{String(n).padStart(2, '0')}</b><small>{label}</small></span>
              ))}
            </span>
          </>
        )}
        <span className="more"><Icon name="fireworks" /> Open the midnight screen</span>
      </a>
      <h2>Games</h2>
      <div className="home-list">
      <nav>
        <Tile href="#bingo" icon="bingo" name="Bingo" />
        <Tile href="#charades" icon="mask" name="Charades" />
        <Tile href="#raffle" icon="ticket" name="Raffle" />
        <Tile href="#chairs" icon="chair" name="Musical chairs" />
        <Tile href="#wheel" icon="wheel" name="Spin the wheel" />
        <Tile href="#gifts" icon="gift" name="Gift exchange" />
      </nav>
      <h2>Greetings and holidays</h2>
      <nav>
        <Tile href="#wall" icon="chat" name="Party wall" />
        <Tile href="#cards" icon="card" name="Greeting cards" />
        <Tile href="#wishes" icon="star" name="New Year wishes" />
        <Tile href="#holidays" icon="bell" name="Holidays" />
      </nav>
      <button className="share" onClick={() => setSharing(true)}>Share Holi</button>
      <p className="wish"><Icon name={theme.icon} /> {theme.greeting} <Icon name={theme.icon} /></p>
      <p className="version">Version {__VERSION__}</p>
      </div>
      {sharing && <ShareApp close={() => setSharing(false)} />}
    </>
  )
}

function ShareApp({ close }: { close: () => void }) {
  const link = location.href.split(/[?#]/)[0]
  const [copied, setCopied] = useState('')
  const send = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Holi', url: link })
      else { await navigator.clipboard.writeText(link); setCopied('Link copied.') }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setCopied(link)
    }
  }
  return (
    <div className="overlay stage" role="dialog" aria-modal="true" aria-label="Share Holi">
      <span>Point a camera here to open Holi</span>
      <Qr text={link} />
      <button onClick={send}>Send the link</button>
      {copied && <span role="status">{copied}</span>}
      <button className="main" autoFocus onClick={close}>Done</button>
    </div>
  )
}

function Tile({ href, icon, name }: { href: string; icon: IconName; name: string }) {
  return (
    <a className="card tile" href={href}>
      <span className={icon === 'mask' || icon === 'gift' ? 'badge' : 'badge red'}><Icon name={icon} /></span>
      <span><strong>{name}</strong></span>
      <i aria-hidden="true">›</i>
    </a>
  )
}
