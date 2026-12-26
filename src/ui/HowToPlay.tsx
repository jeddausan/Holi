import { useEffect, useRef, type ReactNode } from 'react'
import type { Help } from '../lib/help'

/** A full screen of numbered steps, opened at the top and closed with “Got it” or Escape. */
export function Steps({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDivElement>(null)
  useEffect(() => {
    dialog.current!.focus({ preventScroll: true }) // open at the top, not at the button below the steps
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', escape)
    return () => removeEventListener('keydown', escape)
  }, [])
  return (
    <div className="overlay how-to" ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}>
      <h2>{title}</h2>
      {children}
      <button className="main" onClick={close}>Got it</button>
    </div>
  )
}

export function HowToPlay({ help, close }: { help: Help; close: () => void }) {
  return (
    <Steps title={`How to play ${help.name}`} close={close}>
      <ol>
        {help.steps.map(([picture, text], i) => (
          <li className="card" key={picture}>
            <p><b>{i + 1}</b>{text}</p>
            <img src={`${import.meta.env.BASE_URL}help/${picture}.webp`} alt="" />
          </li>
        ))}
      </ol>
    </Steps>
  )
}
