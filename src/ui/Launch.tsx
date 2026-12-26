import { useEffect, useState } from 'react'
import { LAUNCH } from '../lib/launch'
import { SantaHat } from './icons'
import { Fireworks } from './Midnight'
import { Snow } from './Snow'

export function Launch({ snow, done }: { snow: boolean; done: () => void }) {
  const [party, setParty] = useState(false)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const timers = [setTimeout(() => setParty(true), 2200), setTimeout(() => setLeaving(true), LAUNCH), setTimeout(done, LAUNCH + 400)]
    return () => timers.forEach(clearTimeout)
  }, [])
  return (
    <div className={leaving ? 'launch leaving' : 'launch'} role="status" aria-label="Holi is opening">
      {snow && <Snow />}
      {party && <Fireworks />}
      <div className="launch-art">
        <svg className="launch-tree" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path pathLength="1" d="M12 3l5 6h-2.5l4 5H15l4 4.5H5L9 14H5.5l4-5H7zM12 18.5V22" />
          {[[12, 9], [10, 13], [14.5, 14], [9, 17], [13, 17.5]].map(([x, y], i) =>
            <circle key={i} cx={x} cy={y} r=".8" style={{ animationDelay: `${1.6 + i * 0.25}s` }} />)}
        </svg>
        <SantaHat />
      </div>
      <strong className="launch-name">Holi</strong>
      <p className="launch-wish">Merry Christmas and a happy New Year</p>
      <div className="launch-bar" aria-hidden="true"><i style={{ animationDuration: `${LAUNCH}ms` }} /></div>
    </div>
  )
}
