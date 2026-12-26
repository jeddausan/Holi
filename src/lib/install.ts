/** How to keep Holi on the Home Screen, which differs from phone to phone. */
export type PhoneKind = 'installed' | 'inapp' | 'iphone' | 'android' | 'computer'

export function phoneKind(agent: string, touches: number, standalone: boolean): PhoneKind {
  if (standalone) return 'installed'
  // Messenger, Facebook, Instagram and Line open links in their own browser, which cannot add to the Home Screen
  if (/FBAN|FBAV|FB_IAB|Instagram|Line\//.test(agent)) return 'inapp'
  if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && touches > 1)) return 'iphone'
  return /Android/.test(agent) ? 'android' : 'computer'
}

export const GUIDES: Record<Exclude<PhoneKind, 'installed'>, string[]> = {
  iphone: [
    'Tap the Share button, a square with an arrow pointing up. If you cannot see it, tap ••• first.',
    'Scroll down and tap “Add to Home Screen”.',
    'Tap “Add”. Holi now has its own icon.',
  ],
  android: [
    'Tap ⋮ at the top right of the browser.',
    'Tap “Add to Home screen” or “Install app”.',
    'Tap “Install” or “Add”. Holi now has its own icon.',
  ],
  computer: [
    'In Chrome or Edge, click the install icon at the right of the address bar. In Safari, use File, then “Add to Dock”.',
    'Click “Install” or “Add”.',
  ],
  inapp: [
    'You are inside another app’s browser. Tap ••• or ⋮ and choose “Open in browser”.',
    'Once Holi is open in Safari or Chrome, tap “Add to Home Screen” here again.',
  ],
}
