import { holidays } from '../lib/holidays'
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
