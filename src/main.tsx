import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './ui/App'
import './style.css'

// A new version takes over and reloads as soon as it is downloaded, instead of on the second visit.
registerSW({ immediate: true })
createRoot(document.getElementById('root')!).render(<App />)
