import { useEffect, useState } from 'react'
import { LAUNCH } from '../lib/launch'
import { Fireworks } from './Midnight'
import { Santa } from './Santa'
import { Snow } from './Snow'

export function Launch({ snow, done }: { snow: boolean; done: () => void }) {
  const [party, setParty] = useState(false)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const timers = [setTimeout(() => setParty(true), 3600), setTimeout(() => setLeaving(true), LAUNCH), setTimeout(done, LAUNCH + 400)]
    return () => timers.forEach(clearTimeout)
  }, [])
  return (
    <div className={leaving ? 'launch leaving' : 'launch'} role="status" aria-label="Holi is opening">
      {snow && <Snow />}
      {party && <Fireworks />}
      <Santa />
      <strong className="launch-name">Holi</strong>
      <p className="launch-wish">Merry Christmas and a happy New Year</p>
      <div className="launch-bar" aria-hidden="true"><i style={{ animationDuration: `${LAUNCH}ms` }} /></div>
    </div>
  )
}
