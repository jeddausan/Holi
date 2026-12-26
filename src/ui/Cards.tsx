import { useEffect, useRef, useState } from 'react'
import { DESIGNS, designById, drawCard, H, MESSAGE_MAX, stickerAt, STICKERS, W, type Card, type Sticker } from '../lib/card'
import type { Saved } from '../lib/store'

export function Cards({ saved, save }: { saved: Saved; save: (part: Partial<Saved>) => void }) {
  const card = saved.card
  const change = (part: Partial<Card>) => save({ card: { ...card, ...part } })
  const canvas = useRef<HTMLCanvasElement>(null)
  const [photo, setPhoto] = useState<HTMLImageElement>() // kept only while this screen is open
  const [note, setNote] = useState('')
  const [stickers, setStickers] = useState<Sticker[]>([]) // like the photo, only while this screen is open
  const held = useRef(-1)
  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    // the picture is fitted inside its box, so take off any empty margin
    const scale = Math.min(box.width / W, box.height / H)
    return [(e.clientX - box.left - (box.width - W * scale) / 2) / scale, (e.clientY - box.top - (box.height - H * scale) / 2) / scale] as const
  }
  const grab = (e: React.PointerEvent<HTMLCanvasElement>) => {
    held.current = stickerAt(stickers, ...point(e))
    if (held.current >= 0) e.currentTarget.setPointerCapture(e.pointerId)
  }
  const drag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const i = held.current
    if (i < 0) return
    const [x, y] = point(e)
    setStickers(all => all.map((s, j) => (j === i ? { ...s, x: Math.min(W - 40, Math.max(40, x)), y: Math.min(H - 40, Math.max(40, y)) } : s)))
  }
  const stick = (kind: string) => setStickers(all => [...all, { kind, x: 190 + (all.length % 4) * 230, y: 170 + Math.floor(all.length / 4) * 160 }].slice(-12))

  useEffect(() => {
    let off = false
    const paint = () => { const c = canvas.current?.getContext('2d'); if (c && !off) drawCard(c, card, photo, stickers) }
    paint()
    void document.fonts?.load('700 100px "Fraunces Variable"').then(paint, () => {})
    return () => { off = true }
  }, [card.design, card.message, card.from, photo, stickers])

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
        <canvas ref={canvas} width={W} height={H} role="img" className={stickers.length ? 'movable' : undefined}
          onPointerDown={grab} onPointerMove={drag} onPointerUp={() => { held.current = -1 }} onPointerCancel={() => { held.current = -1 }}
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
        <span>Stickers{stickers.length ? ' (drag them on the card)' : ''}</span>
        <div className="stickers" role="group" aria-label="Add a sticker">
          {STICKERS.map(s => <button key={s} aria-label={`Add ${s}`} onClick={() => stick(s)}>{s}</button>)}
        </div>
        {stickers.length > 0 && <button onClick={() => setStickers([])}>Remove stickers</button>}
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
