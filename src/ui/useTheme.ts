import { useEffect, useState } from 'react'
import { themeFor, themeNamed } from '../lib/theme'

/** Today's theme, changed by itself when the date does. `?theme=valentine` shows one ahead of its day. */
export function useTheme() {
  const pick = () => themeNamed(new URLSearchParams(location.search).get('theme')) ?? themeFor(new Date())
  const [theme, set] = useState(pick)
  useEffect(() => {
    const look = () => set(pick())
    const id = setInterval(look, 30_000)
    document.addEventListener('visibilitychange', look)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', look) }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme.id
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim())
  }, [theme])
  return theme
}
