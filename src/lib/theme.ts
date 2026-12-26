// The look of the app follows the calendar: each holiday has its own colours (in style.css) and greeting.
import type { IconName } from '../ui/icons'

export type Theme = { id: string; greeting: string; icon: IconName; winter: boolean } // winter: snow and Santa hats

export const THEMES: Theme[] = [
  { id: 'christmas', greeting: 'Merry Christmas and a happy New Year', icon: 'holly', winter: true },
  { id: 'rizal', greeting: 'Remembering José Rizal', icon: 'star', winter: false },
  { id: 'newyear', greeting: 'Manigong Bagong Taon!', icon: 'fireworks', winter: true },
  { id: 'kings', greeting: 'Happy Three Kings', icon: 'star', winter: true },
  { id: 'valentine', greeting: 'Happy Valentine’s Day', icon: 'heart', winter: false },
  { id: 'freedom', greeting: 'Happy Independence Day', icon: 'star', winter: false },
  { id: 'undas', greeting: 'A peaceful Undas', icon: 'candle', winter: false },
  { id: 'everyday', greeting: 'Have a good time together', icon: 'gift', winter: false },
]

/** The holiday's logo, under public/. */
export const logoFor = (id: string) => ({ svg: `logo/${id}.svg`, png: `logo/${id}.png` })

export const themeNamed = (id: string | null) => THEMES.find(t => t.id === id)

export function themeFor(now: Date): Theme {
  const month = now.getMonth() + 1, day = now.getDate()
  const is = (id: string) => themeNamed(id)!
  if (month === 12 && day === 30) return is('rizal')
  if ((month === 12 && day === 31) || (month === 1 && day === 1)) return is('newyear')
  // Three Kings is the Sunday from 2 to 8 January; the look stays until it has passed
  if (month === 1 && day <= 2 + ((7 - new Date(now.getFullYear(), 0, 2).getDay()) % 7)) return is('kings')
  if (month === 2 && day >= 7 && day <= 14) return is('valentine')
  if (month === 6 && day >= 10 && day <= 12) return is('freedom')
  if ((month === 10 && day === 31) || (month === 11 && day <= 2)) return is('undas')
  // here the Christmas season starts with September
  return is(month >= 9 ? 'christmas' : 'everyday')
}
