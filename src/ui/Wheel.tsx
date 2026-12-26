import { useEffect, useRef, useState } from 'react'
import { names } from '../lib/raffle'
import type { Saved } from '../lib/store'
import { playBeep, playTicks, wakeSound } from '../lib/sound'
import { sliceAt, spinTo, tickTimes, WHEEL_LISTS } from '../lib/wheel'

const MOST = 16
const COLOURS = ['#a8232c', '#1f5e3f', '#c8912e']

const point = (degrees: number, r: number) => {
  const a = (degrees - 90) * Math.PI / 180
  return `${100 + r * Math.cos(a)} ${100 + r * Math.sin(a)}`
}

export function Wheel({ saved, save }: { saved: Saved; save: (part: Partial<Saved>) => void }) {
  const items = names(saved.wheel).slice(0, MOST)
  const [turned, setTurned] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const slice = 360 / Math.max(items.length, 1)
  const spin = () => {
    const to = spinTo(turned, Math.floor(Math.random() * items.length), items.length)
    const landed = items[sliceAt(to, items.length)]
    setTurned(to); setSpinning(true); setResult('')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    wakeSound()
    if (!still) playTicks(tickTimes(turned, to, items.length, 4))
    timer.current = setTimeout(() => { setSpinning(false); setResult(landed); playBeep(true); navigator.vibrate?.(120) }, still ? 300 : 4100)
  }
  // three colours in turn, but the last slice must not match the first
  const colour = (i: number) => (i === items.length - 1 && i % 3 === 0 && i > 0 ? COLOURS[1] : COLOURS[i % 3])

  return (
    <>
      <section className="card center">
        <div className="wheel">
          <svg viewBox="0 0 200 200" style={{ transform: `rotate(${turned}deg)` }} role="img" aria-label={`Wheel with ${items.join(', ')}`}>
            {items.map((item, i) => (
              <g key={i}>
                {items.length === 1
                  ? <circle cx="100" cy="100" r="98" fill={colour(i)} />
                  : <path d={`M100 100L${point(i * slice, 98)}A98 98 0 ${slice > 180 ? 1 : 0} 1 ${point((i + 1) * slice, 98)}Z`} fill={colour(i)} />}
                <text className={colour(i) === COLOURS[2] ? 'on-gold' : ''} textAnchor="end" dominantBaseline="middle"
                  transform={`rotate(${(i + 0.5) * slice - 90} 100 100)`} x="192" y="100">
                  {item.length > 14 ? `${item.slice(0, 13)}…` : item}
                </text>
              </g>
            ))}
            <circle cx="100" cy="100" r="14" fill="#fffaf0" />
          </svg>
        </div>
        <div aria-live="assertive"><strong className="winner" key={result}>{spinning ? '…' : result || 'Spin it!'}</strong></div>
        <button className="main" onClick={spin} disabled={spinning || items.length < 2}>{spinning ? 'Spinning…' : 'Spin'}</button>
        {items.length < 2 && <span>Type at least two things below.</span>}
      </section>
      <section className="card">
        <span>Ready lists</span>
        <div className="choices" role="group" aria-label="Ready lists">
          {Object.entries(WHEEL_LISTS).map(([name, list]) => (
            <button key={name} aria-pressed={saved.wheel === list} disabled={spinning} onClick={() => {
              const typed = saved.wheel.trim() && !Object.values(WHEEL_LISTS).includes(saved.wheel)
              if (!typed || confirm('Replace your list with this one?')) { save({ wheel: list }); setResult('') }
            }}>{name}</button>
          ))}
        </div>
        <label htmlFor="wheel-items">Dares or names, one on each line (up to {MOST})</label>
        <textarea id="wheel-items" rows={9} value={saved.wheel} disabled={spinning}
          onChange={e => { save({ wheel: e.target.value }); setResult('') }} />
      </section>
    </>
  )
}
