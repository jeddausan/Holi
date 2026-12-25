import { qrMatrix } from '../lib/qr'

export function Qr({ text }: { text: string }) {
  const m = qrMatrix(text)
  const size = m.length + 8 // a white margin of four squares, which scanners need
  const path = m.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x + 4} ${y + 4}h1v1h-1z` : ''))).join('')
  return (
    <svg className="qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="QR code that opens the game">
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" shapeRendering="crispEdges" />
    </svg>
  )
}
