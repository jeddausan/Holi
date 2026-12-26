import { useEffect, useRef } from 'react'
import type { Help } from '../lib/help'

export function HowToPlay({ help, close }: { help: Help; close: () => void }) {
  const dialog = useRef<HTMLDivElement>(null)
  useEffect(() => {
    dialog.current!.focus({ preventScroll: true }) // open at the top, not at the button below the pictures
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', escape)
    return () => removeEventListener('keydown', escape)
  }, [])
  return (
    <div className="overlay how-to" ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`How to play ${help.name}`}>
      <h2>How to play {help.name}</h2>
      <ol>
        {help.steps.map(([picture, text], i) => (
          <li className="card" key={picture}>
            <p><b>{i + 1}</b>{text}</p>
            <img src={`${import.meta.env.BASE_URL}help/${picture}.webp`} alt="" />
          </li>
        ))}
      </ol>
      <button className="main" onClick={close}>Got it</button>
    </div>
  )
}
