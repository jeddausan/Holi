import { holidays } from '../lib/holidays'
import type { Saved } from '../lib/store'
import { useNow } from './hooks'

export function Holidays() {
  return (
    <>
      {holidays(useNow()).map(h => (
        <section className="card holiday" key={h.name}>
          <b>{h.days === 0 ? 'Today' : <>{h.days}<small>{h.days === 1 ? 'day' : 'days'}</small></>}</b>
          <span>
            <strong>{h.name}</strong>
            <span>{h.date.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
            <span>{h.about}</span>
          </span>
        </section>
      ))}
    </>
  )
}

export function Wishes({ saved, save }: { saved: Saved; save: (part: Partial<Saved>) => void }) {
  return (
    <section className="card">
      <label htmlFor="wishes">Wishes and resolutions, one on each line</label>
      <textarea id="wishes" rows={9} maxLength={2000} placeholder={'Good health for Lola\nI will practise every day'}
        value={saved.wishes} onChange={e => save({ wishes: e.target.value })} />
      <span>Pass this phone around. At midnight they appear one by one on its Midnight screen.</span>
      <a className="more" href="#midnight">Open the midnight screen</a>
    </section>
  )
}
