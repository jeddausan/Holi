import { useEffect, useState } from 'react'
import { logoFor, themeFor, themeNamed } from '../lib/theme'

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
    // the browser's tab, and the icon a phone takes when Holi is added to the Home Screen
    const logo = logoFor(theme.id), at = import.meta.env.BASE_URL
    document.querySelector('link[rel="icon"]')?.setAttribute('href', at + logo.svg)
    document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute('href', at + logo.png)
  }, [theme])
  return theme
}
