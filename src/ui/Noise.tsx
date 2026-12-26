import { useEffect, useRef, useState } from 'react'
import { hushMusic } from '../lib/music'
import { allowMotion, shakeDetector } from '../lib/shake'
import { NOISES, playNoise, type NoiseId } from '../lib/sound'
import { useAwake } from './hooks'

/** Noise for midnight without firecrackers: tap one, or shake the phone to play the last one again. */
export function Noise() {
  const [last, setLast] = useState<NoiseId>('torotot')
  const [played, setPlayed] = useState(0) // a new number restarts the picture's jump
  const [shaking, setShaking] = useState(false)
  const [refused, setRefused] = useState(false)
  useAwake() // the screen stays on while it waits to be shaken
  const play = (id: NoiseId) => {
    setLast(id)
    setPlayed(n => n + 1)
    hushMusic(1.8)
    playNoise(id)
    navigator.vibrate?.(id === 'cracker' ? [40, 40, 40, 40, 40, 40, 200] : 80)
  }
  // the listener is added once and reads the latest choice through a ref
  const shaken = useRef(() => {})
  shaken.current = () => play(last)
  useEffect(() => {
    if (!shaking) return
    const feel = shakeDetector(700)
    const move = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity
      if (a && feel({ x: a.x ?? 0, y: a.y ?? 0, z: a.z ?? 0, t: e.timeStamp })) shaken.current()
    }
    addEventListener('devicemotion', move)
    return () => removeEventListener('devicemotion', move)
  }, [shaking])

  return (
    <>
      <div className="noises">
        {NOISES.map(n => (
          <button key={n.id} className="card" data-chosen={shaking && last === n.id} onClick={() => play(n.id)}>
            <span aria-hidden="true" key={last === n.id ? played : 0} className={last === n.id && played ? 'jump' : undefined}>{n.face}</span>
            {n.name}
          </button>
        ))}
      </div>
      <button className={shaking ? undefined : 'main'} aria-pressed={shaking}
        onClick={async () => {
          if (shaking) return setShaking(false)
          const allowed = await allowMotion()
          setShaking(allowed)
          setRefused(!allowed)
        }}>
        {shaking ? 'Stop shaking' : 'Shake to play'}
      </button>
      {refused && <p className="card bad" role="status">Holi cannot feel a shake here. Allow motion if your phone asks, or tap a noisemaker.</p>}
    </>
  )
}
