import { useEffect, useRef } from 'react'
import { fall, flakes } from '../lib/snow'

/** Snow behind the page. It draws on its own canvas, so no screen re-renders while it falls. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0, height = 0, frame = 0, before = 0
    let snow = flakes(0, 0, 0)

    const paint = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.strokeStyle = ctx.fillStyle = getComputedStyle(canvas).color
      for (const f of snow) {
        ctx.beginPath()
        if (f.r < 4.5) { ctx.arc(f.x, f.y, f.r * 0.7, 0, Math.PI * 2); ctx.fill(); continue }
        for (let i = 0; i < 3; i++) { // the big ones are six-armed flakes
          const a = f.phase / 3 + (i * Math.PI) / 3
          ctx.moveTo(f.x - Math.cos(a) * f.r, f.y - Math.sin(a) * f.r)
          ctx.lineTo(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r)
        }
        ctx.stroke()
      }
    }
    const tick = (now: number) => {
      snow = fall(snow, Math.min((now - before) / 1000, 0.05), width, height)
      before = now
      paint()
      frame = requestAnimationFrame(tick)
    }
    const start = () => {
      cancelAnimationFrame(frame)
      const scale = devicePixelRatio || 1
      if (innerWidth !== width) snow = flakes(Math.min(90, Math.round(innerWidth / 7)), innerWidth, innerHeight)
      width = innerWidth; height = innerHeight
      canvas.width = width * scale; canvas.height = height * scale
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.lineWidth = 1.2
      paint()
      before = performance.now()
      if (!still.matches) frame = requestAnimationFrame(tick)
    }
    start()
    addEventListener('resize', start)
    still.addEventListener('change', start)
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', start); still.removeEventListener('change', start) }
  }, [])
  return <canvas ref={ref} className="snow" aria-hidden="true" />
}
