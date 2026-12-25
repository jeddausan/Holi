import { useState } from 'react'
import { drawGifts, giftCode, readGift, type Gift } from '../lib/gifts'
import { names } from '../lib/raffle'
import type { Saved } from '../lib/store'
import { Icon } from './icons'

type Props = { saved: Saved; save: (part: Partial<Saved>) => void }

export function Gifts({ saved, save }: Props) {
  const people = names(saved.givers)
  const [open, setOpen] = useState<{ gift: Gift; shown: boolean } | null>(null)
  const [note, setNote] = useState('')

  const share = async ({ giver, to }: Gift) => {
    const url = `${location.href.split('#')[0]}#secret/${giftCode(giver, to)}`
    try {
      if (navigator.share) await navigator.share({ title: `Gift exchange: for ${giver} only`, url })
      else { await navigator.clipboard.writeText(url); setNote(`Link for ${giver} copied. Send it to ${giver} only.`) }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setNote('Could not share. Use pass the phone instead.')
    }
  }

  if (open) return (
    <div className="overlay stage">
      {open.shown ? (
        <>
          <span>{open.gift.giver}, your gift goes to</span>
          <strong>{open.gift.to}</strong>
          <button className="main" onClick={() => setOpen(null)}>Hide and pass the phone</button>
        </>
      ) : (
        <>
          <span>Give the phone to</span>
          <strong>{open.gift.giver}</strong>
          <button className="main" onClick={() => setOpen({ ...open, shown: true })}>I am {open.gift.giver}, show me</button>
          <button onClick={() => setOpen(null)}>Back</button>
        </>
      )}
    </div>
  )

  if (saved.draw.length) return (
    <>
      <p className="center">The names are drawn. Each person looks once. Do not look for anyone else.</p>
      <section className="card">
        {[...saved.draw].sort((a, b) => a.giver.localeCompare(b.giver)).map(g => (
          <div className="giver" key={g.giver}>
            <strong>{g.giver}</strong>
            <button onClick={() => setOpen({ gift: g, shown: false })}>Pass the phone</button>
            <button onClick={() => share(g)}>Send link</button>
          </div>
        ))}
        {note && <p role="status">{note}</p>}
      </section>
      <button onClick={() => { if (confirm('Draw again? Everyone has to look again.')) { save({ draw: [] }); setNote('') } }}>Draw again</button>
    </>
  )

  return (
    <>
      <p className="center">Each person secretly gets one name to buy a gift for.</p>
      <section className="card">
        <label htmlFor="givers">Who is joining? One name on each line.</label>
        <textarea id="givers" rows={8} value={saved.givers} onChange={e => save({ givers: e.target.value })} />
        <button className="main" disabled={people.length < 3} onClick={() => save({ draw: drawGifts(people) })}>Draw names</button>
        <span>{people.length < 3 ? 'Add at least 3 names.' : `${people.length} people`}</span>
      </section>
    </>
  )
}

export function Secret({ code }: { code: string }) {
  const gift = readGift(code)
  const [shown, setShown] = useState(false)
  if (!gift) return (
    <section className="card center">
      <p>This link does not work. Ask the organiser to send it again.</p>
    </section>
  )
  return (
    <div className="stage">
      <span className="badge red"><Icon name="gift" /></span>
      {shown ? (
        <>
          <span>{gift.giver}, your gift goes to</span>
          <strong>{gift.to}</strong>
          <span>Keep it a secret.</span>
        </>
      ) : (
        <>
          <strong>{gift.giver}</strong>
          <button className="main" onClick={() => setShown(true)}>Show my name draw</button>
        </>
      )}
    </div>
  )
}
