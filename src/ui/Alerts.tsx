import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { bingoNews, midnightNews, reminder, wallNews, type News } from '../lib/notify'
import { useNow } from './hooks'
import { Steps } from './HowToPlay'
import type { Game } from './useRoom'
import type { useWall } from './useWall'

const allowed = () => typeof Notification === 'undefined' ? 'unsupported' : Notification.permission

/** The phone's own notification, for when Holi is open but out of sight. */
async function ring(news: News) {
  if (allowed() !== 'granted') return
  const options = { body: news.text, tag: news.id, icon: `${import.meta.env.BASE_URL}icon-192.png` }
  try {
    const worker = await navigator.serviceWorker?.getRegistration()
    if (worker) await worker.showNotification(news.title, options)
    else new Notification(news.title, options)
  } catch { /* the banner inside Holi still shows */ }
}

/** Watches the wall, Bingo and the clock, and says what happened on whatever screen is open. */
export function Alerts({ game, party, page }: { game: Game; party: ReturnType<typeof useWall>; page: string }) {
  const [shown, setShown] = useState<News | null>(null)
  const tell = (list: News[]) => {
    for (const news of list) {
      const here = news.href === `#${page}` || (news.href === '#bingo' && page === 'card') || (news.href === '#wall' && page === 'midnight')
      if (document.hidden) void ring(news)
      if (document.hidden || !here) setShown(news)
    }
  }
  const room = useRef(game.room), wall = useRef(party.wall), now = useNow(), clock = useRef(now)
  useEffect(() => { tell(bingoNews(room.current, game.room, game.seat)); room.current = game.room }, [game.room])
  useEffect(() => { tell(wallNews(wall.current, party.wall, party.you)); wall.current = party.wall }, [party.wall])
  useEffect(() => { tell(midnightNews(clock.current, now)); clock.current = now }, [now])
  // the banner leaves a few seconds after it has been on a screen someone can see
  useEffect(() => {
    if (!shown) return
    let id: ReturnType<typeof setTimeout> | undefined
    const start = () => { clearTimeout(id); if (!document.hidden) id = setTimeout(() => setShown(null), 6000) }
    start()
    document.addEventListener('visibilitychange', start)
    return () => { clearTimeout(id); document.removeEventListener('visibilitychange', start) }
  }, [shown])
  if (!shown) return null
  return (
    <a className="alert" href={shown.href} role="status" onClick={() => setShown(null)}>
      <strong>{shown.title}</strong>
      <span>{shown.text}</span>
    </a>
  )
}

/** Where notifications are switched on. */
export function Notify() {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState(allowed)
  const ask = async () => setState(await Notification.requestPermission())
  const remind = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([reminder(new Date())], { type: 'text/calendar' }))
    a.download = 'holi-midnight.ics'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <>
      <button className="share" onClick={() => { setState(allowed()); setOpen(true) }}>Notifications</button>
      {open && createPortal(
        <Steps title="Notifications" close={() => setOpen(false)}>
          <section className="card center how-card">
            <p>Holi tells you about new wall messages, Bingo rounds and midnight while it is open.</p>
            {state === 'default' && <button className="main" onClick={ask}>Turn on notifications</button>}
            {state === 'granted' && <p><strong>Notifications are on.</strong></p>}
            {state === 'denied' && <p>Notifications are blocked. Allow them for Holi in your phone’s settings.</p>}
            {state === 'unsupported' && <p>On an iPhone, add Holi to the Home Screen first and open it from there.</p>}
          </section>
          <section className="card center how-card">
            <p>Holi cannot reach a closed phone. Your calendar can.</p>
            <button onClick={remind}>Remind me at midnight</button>
          </section>
        </Steps>, document.body)}
    </>
  )
}
