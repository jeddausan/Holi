import type { ReactNode } from 'react'
import { Qr } from './Qr'

/** A full-screen QR code for someone else to point a camera at. */
export function QrScreen({ label = 'QR code', heading, link, close, children }: { label?: string; heading: string; link: string; close: () => void; children?: ReactNode }) {
  return (
    <div className="overlay stage" role="dialog" aria-modal="true" aria-label={label}>
      <span>{heading}</span>
      <Qr text={link} />
      {children}
      <button className="main" autoFocus onClick={close}>Done</button>
    </div>
  )
}
