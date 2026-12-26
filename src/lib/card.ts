// Greeting cards, drawn on the phone itself. The photo never leaves it.

export const MESSAGE_MAX = 160
export const W = 1080, H = 1350

export type DesignId = 'tree' | 'santa' | 'newyear' | 'holly' | 'parol' | 'hearts'
type Design = { id: DesignId; name: string; heading: string; message: string; paper: string; ink: string; accent: string }

export const DESIGNS: Design[] = [
  { id: 'tree', name: 'Christmas tree', heading: 'Merry Christmas', message: 'Wishing you a warm and happy Christmas with everyone you love.', paper: '#fbf4e6', ink: '#1f5e3f', accent: '#a8232c' },
  { id: 'santa', name: 'Santa hat', heading: 'Ho ho ho!', message: 'May your stocking be full and your table be fuller.', paper: '#a8232c', ink: '#fffaf0', accent: '#f4d58a' },
  { id: 'newyear', name: 'Fireworks', heading: 'Happy New Year', message: 'Here is to a bright, healthy and lucky year ahead!', paper: '#14213d', ink: '#fffaf0', accent: '#f4d58a' },
  { id: 'holly', name: 'Holly', heading: 'Happy Holidays', message: 'Thinking of you this season. Maligayang Pasko!', paper: '#1f5e3f', ink: '#fffaf0', accent: '#f4d58a' },
  { id: 'parol', name: 'Parol', heading: 'Maligayang Pasko', message: 'May your home be bright this Christmas, like a parol in the window.', paper: '#2a1b4d', ink: '#fffaf0', accent: '#f4d58a' },
  { id: 'hearts', name: 'Hearts', heading: 'With love', message: 'Just to say you are loved, today and every day.', paper: '#fdf2f2', ink: '#7a2f5c', accent: '#a81f4a' },
]

export const STICKERS = ['🎅', '🎄', '⭐', '❤️', '🎁', '🎉', '🔔', '😂']
export type Sticker = { kind: string; x: number; y: number }
export const STICKER_SIZE = 150

/** The topmost sticker under a point, or -1. */
export const stickerAt = (stickers: Sticker[], x: number, y: number) =>
  stickers.findLastIndex(s => Math.hypot(s.x - x, s.y - y) < STICKER_SIZE * 0.65)

export const designById = (id: string) => DESIGNS.find(d => d.id === id) ?? DESIGNS[0]

/** Breaks text into lines no wider than `max`, keeping the line breaks that were typed. */
export function wrap(text: string, max: number, measure: (s: string) => number): string[] {
  return text.split('\n').flatMap(paragraph => {
    const lines: string[] = []
    let line = ''
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      if (measure(line ? `${line} ${word}` : word) <= max) { line = line ? `${line} ${word}` : word; continue }
      if (line) lines.push(line)
      line = ''
      for (const letter of word) {
        if (line && measure(line + letter) > max) { lines.push(line); line = '' }
        line += letter
      }
    }
    if (line) lines.push(line)
    return lines
  })
}

const circle = (c: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string) => {
  c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill()
}
const shape = (c: CanvasRenderingContext2D, d: string, colour: string) => { c.fillStyle = colour; c.fill(new Path2D(d)) }

/** The picture for each design, drawn around (0, 0) in a space about 400 wide and 360 tall. */
const ART: Record<DesignId, (c: CanvasRenderingContext2D) => void> = {
  tree: c => {
    shape(c, 'M-25 120h50v55h-50z', '#7a4a24')
    shape(c, 'M0 -170L90 -60H45L130 40H75L165 125H-165L-75 40H-130L-45 -60H-90Z', '#1f5e3f')
    for (const [x, y, colour] of [[-30, -60, '#a8232c'], [35, -20, '#c8912e'], [-55, 35, '#c8912e'], [50, 60, '#a8232c'], [0, 20, '#a8232c'], [-95, 100, '#a8232c'], [95, 100, '#c8912e'], [5, 90, '#c8912e']] as const) circle(c, x, y, 15, colour)
    shape(c, 'M0 -215l14 30 33 4-24 23 6 33-29-16-29 16 6-33-24-23 33-4z', '#c8912e')
  },
  santa: c => {
    shape(c, 'M-140 60C-110 -110 -10 -190 80 -160C140 -140 160 -80 170 0C125 -45 90 -55 70 -50C90 -15 105 20 110 65Z', '#d63a45')
    c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-170, 45, 310, 90, 45); c.fill()
    circle(c, 172, 18, 52, '#fffaf0')
  },
  newyear: c => {
    for (const [x, y, r, colour] of [[-90, -30, 130, '#f4d58a'], [110, -90, 95, '#e86a73'], [90, 95, 80, '#8fd3b0']] as const) {
      c.strokeStyle = colour; c.lineWidth = 9; c.lineCap = 'round'
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, cos = Math.cos(a), sin = Math.sin(a)
        c.beginPath(); c.moveTo(x + cos * r * 0.3, y + sin * r * 0.3); c.lineTo(x + cos * r * 0.75, y + sin * r * 0.75); c.stroke()
        circle(c, x + cos * r, y + sin * r, 8, colour)
      }
    }
  },
  parol: c => {
    const points = (r: number, inner: number) => Array.from({ length: 10 }, (_, i) => {
      const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? inner : r
      return `${i ? 'L' : 'M'}${Math.cos(a) * d} ${Math.sin(a) * d}`
    }).join('') + 'Z'
    c.strokeStyle = '#f4d58a'; c.lineWidth = 10
    c.beginPath(); c.arc(0, 0, 165, 0, Math.PI * 2); c.stroke()
    shape(c, points(165, 70), '#e86a73')
    shape(c, points(95, 42), '#f4d58a')
    circle(c, 0, 0, 24, '#fffaf0')
    for (const x of [-90, 90]) for (let i = 0; i < 5; i++) circle(c, x + Math.sin(i) * 6, 145 + i * 16, 8 - i, '#8fd3b0')
  },
  hearts: c => {
    const heart = 'M0 90C-150 -15 -105 -135 -36 -114C-12 -108 0 -84 0 -72C0 -84 12 -108 36 -114C105 -135 150 -15 0 90Z'
    shape(c, heart, '#a81f4a')
    for (const [x, y, s] of [[-170, 70, 0.3], [165, -90, 0.38], [150, 90, 0.22]] as const) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, heart, '#d4798f'); c.restore() }
  },
  holly: c => {
    const leaf = 'M0 0C40 -75 90 -30 120 -75C135 -20 185 -35 215 0C185 35 135 20 120 75C90 30 40 75 0 0Z'
    for (const turn of [-160, -20]) {
      c.save(); c.rotate(turn * Math.PI / 180)
      shape(c, leaf, '#3f8f5f')
      c.strokeStyle = '#1f5e3f'; c.lineWidth = 6; c.beginPath(); c.moveTo(10, 0); c.lineTo(185, 0); c.stroke()
      c.restore()
    }
    for (const [x, y] of [[0, -5], [-38, 40], [38, 40]] as const) { circle(c, x, y, 36, '#d63a45'); circle(c, x - 11, y - 11, 8, '#fffaf0') }
  },
}

export type Card = { design: DesignId; message: string; from: string }

export function drawCard(c: CanvasRenderingContext2D, card: Card, photo?: CanvasImageSource & { width: number; height: number }, stickers: Sticker[] = []) {
  const d = designById(card.design)
  c.fillStyle = d.paper; c.fillRect(0, 0, W, H)
  c.strokeStyle = d.accent; c.lineWidth = 8; c.strokeRect(36, 36, W - 72, H - 72)
  if (photo) {
    const x = 90, y = 90, w = W - 180, h = 620
    const scale = Math.max(w / photo.width, h / photo.height)
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 32); c.clip()
    c.drawImage(photo, x + (w - photo.width * scale) / 2, y + (h - photo.height * scale) / 2, photo.width * scale, photo.height * scale)
    c.restore()
    c.save(); c.translate(W - 190, 670); c.scale(0.5, 0.5); circle(c, 0, 0, 230, d.paper); ART[d.id](c); c.restore()
  } else {
    c.save(); c.translate(W / 2, 390); c.scale(1.35, 1.35); ART[d.id](c); c.restore()
  }
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'
  const fit = (size: number, weight: number, text: string, family: string) => {
    for (;; size -= 4) { c.font = `${weight} ${size}px ${family}`; if (size <= 24 || c.measureText(text).width <= W - 160) return }
  }
  const title = '"Fraunces Variable", Georgia, serif', body = 'system-ui, sans-serif'
  c.fillStyle = d.accent; fit(104, 700, d.heading, title); c.fillText(d.heading, W / 2, 850)
  c.fillStyle = d.ink
  let size = 52, lines: string[]
  for (;; size -= 4) {
    c.font = `500 ${size}px ${body}`
    lines = wrap(card.message.trim() || d.message, W - 200, s => c.measureText(s).width)
    if (lines.length * size * 1.4 <= 300 || size <= 28) break
  }
  lines.slice(0, 8).forEach((line, i) => c.fillText(line, W / 2, 940 + i * size * 1.4))
  if (card.from.trim()) {
    const from = `From ${card.from.trim()}`
    c.fillStyle = d.accent; fit(52, 700, from, title); c.fillText(from, W / 2, H - 90)
  }
  c.textBaseline = 'middle'
  c.font = `${STICKER_SIZE}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
  c.fillStyle = '#000'
  for (const s of stickers) c.fillText(s.kind, s.x, s.y)
}
