import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { GUIDES, phoneKind } from '../lib/install'
import { Steps } from './HowToPlay'

type Prompt = Event & { prompt: () => Promise<unknown> }
// Android and desktop Chrome offer this once, often before any screen is drawn, so it is caught here.
let offered: Prompt | null = null
if (typeof addEventListener === 'function') addEventListener('beforeinstallprompt', e => { e.preventDefault(); offered = e as Prompt })

const kindNow = () => phoneKind(navigator.userAgent, navigator.maxTouchPoints,
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true)

/** A way to the steps, gone once Holi is on the Home Screen. */
export function Install() {
  const [kind, setKind] = useState(kindNow)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const done = () => { setOpen(false); setKind('installed') }
    addEventListener('appinstalled', done)
    return () => removeEventListener('appinstalled', done)
  }, [])
  if (kind === 'installed') return null
  const install = async () => {
    await offered!.prompt()
    offered = null // the browser allows one go; after that the steps remain
    setOpen(false)
  }
  return (
    <>
      <button className="share" onClick={() => setOpen(true)}>Add to Home Screen</button>
      {/* outside Home's scrolling list, which would otherwise hold the full screen inside it */}
      {open && createPortal(
        <Steps title="Add to Home Screen" close={() => setOpen(false)}>
          {offered && <button className="main" onClick={install}>Install now</button>}
          <ol>
            {GUIDES[kind].map((text, i) => <li className="card" key={text}><p><b>{i + 1}</b>{text}</p></li>)}
          </ol>
          {kind === 'iphone' && <p className="how-note">The Home Screen icon starts fresh: join games and party walls again from it. A wall or game you are hosting stays in the browser, so finish it there.</p>}
        </Steps>, document.body)}
    </>
  )
}
