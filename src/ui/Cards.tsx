import { useEffect, useRef, useState } from 'react'
import { DESIGNS, designById, drawCard, H, MESSAGE_MAX, W, type Card } from '../lib/card'
import type { Saved } from '../lib/store'

export function Cards({ saved, save }: { saved: Saved; save: (part: Partial<Saved>) => void }) {
  const card = saved.card
  const change = (part: Partial<Card>) => save({ card: { ...card, ...part } })
  const canvas = useRef<HTMLCanvasElement>(null)
  const [photo, setPhoto] = useState<HTMLImageElement>() // kept only while this screen is open
  const [note, setNote] = useState('')

  useEffect(() => {
    let off = false
    const paint = () => { const c = canvas.current?.getContext('2d'); if (c && !off) drawCard(c, card, photo) }
    paint()
    void document.fonts?.load('700 100px "Fraunces Variable"').then(paint, () => {})
    return () => { off = true }
  }, [card.design, card.message, card.from, photo])

  const pick = (file?: File) => {
    if (!file) return
    const url = URL.createObjectURL(file), img = new Image()
    img.onload = () => { setPhoto(img); setNote(''); URL.revokeObjectURL(url) }
    img.onerror = () => { setNote('That picture would not open. Try another one.'); URL.revokeObjectURL(url) }
    img.src = url
  }
  const picture = () => new Promise<File | null>(done =>
    canvas.current!.toBlob(b => done(b && new File([b], 'holi-card.png', { type: 'image/png' })), 'image/png'))
  const download = (file: File) => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
    setNote('Card saved to your downloads.')
  }
  const send = async () => {
    const file = await picture()
    if (!file) return setNote('The card could not be made. Try again.')
    if (!navigator.canShare?.({ files: [file] })) return download(file)
    try { await navigator.share({ files: [file] }); setNote('') }
    catch (e) { if ((e as Error).name !== 'AbortError') download(file) }
  }

  return (
    <>
      <section className="card center k-preview">
        <canvas ref={canvas} width={W} height={H} role="img"
          aria-label={`${designById(card.design).heading}. ${card.message || designById(card.design).message}${card.from ? ` From ${card.from}` : ''}`} />
        <div className="k-actions">
          <button className="main" onClick={send}>Share card</button>
          <button onClick={async () => { const f = await picture(); if (f) download(f) }}>Save picture</button>
        </div>
        {note && <span role="status">{note}</span>}
      </section>
      <section className="card">
        <span>Design</span>
        <div className="choices k-designs" role="group" aria-label="Design">
          {DESIGNS.map(d => <button key={d.id} aria-pressed={card.design === d.id} onClick={() => change({ design: d.id })}>{d.name}</button>)}
        </div>
        <label htmlFor="k-message">Your message</label>
        <textarea id="k-message" rows={4} maxLength={MESSAGE_MAX} placeholder={designById(card.design).message}
          value={card.message} onChange={e => change({ message: e.target.value })} />
        <label htmlFor="k-from">From</label>
        <input id="k-from" maxLength={30} placeholder="Your name" value={card.from} onChange={e => change({ from: e.target.value })} />
        <label htmlFor="k-photo">Photo (optional, it stays on your phone)</label>
        <input id="k-photo" type="file" accept="image/*" onChange={e => pick(e.target.files?.[0])} />
        {photo && <button onClick={() => { setPhoto(undefined); (document.getElementById('k-photo') as HTMLInputElement).value = '' }}>Remove photo</button>}
      </section>
    </>
  )
}
