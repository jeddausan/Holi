import { useEffect, useState } from 'react'
import { launchMs, sceneFor } from '../lib/launch'
import type { Theme } from '../lib/theme'
import { Fireworks } from './Midnight'
import { Santa } from './Santa'
import { Scene } from './Scenes'
import { Snow } from './Snow'

export function Launch({ theme, snow, done }: { theme: Theme; snow: boolean; done: () => void }) {
  const [scene] = useState(() => sceneFor(theme.id))
  const long = launchMs(theme.id)
  const quiet = scene === 'rizal' || scene === 'undas' // days of remembrance: no fireworks
  const [party, setParty] = useState(false)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const timers = [setTimeout(() => setParty(!quiet), long - 1900), setTimeout(() => setLeaving(true), long), setTimeout(done, long + 400)]
    return () => timers.forEach(clearTimeout)
  }, [])
  const skip = () => { setLeaving(true); setTimeout(done, 400) } // the fade, so the tap does not fall through
  return (
    <div className={`launch${leaving ? ' leaving' : ''}${scene === 'santa' ? '' : ' short'}`} role="status" aria-label="Holi is opening" onClick={skip}>
      {snow && <Snow />}
      {party && <Fireworks />}
      {scene === 'santa' ? <Santa /> : <Scene name={scene} />}
      <strong className="launch-name">Holi</strong>
      <p className="launch-wish">{theme.greeting}</p>
      <div className="launch-bar" aria-hidden="true"><i style={{ animationDuration: `${long}ms` }} /></div>
      <button className="skip">Skip</button>
    </div>
  )
}
