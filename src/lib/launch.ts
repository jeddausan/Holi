/** How long the launch screen shows before the app, in milliseconds. */
export const LAUNCH = 6000 // long enough for Santa to finish
const SEEN = 'holi.launched'

type Box = Pick<Storage, 'getItem' | 'setItem'>

/** Once per launch: a refresh, or the app updating itself, goes straight back. */
export const needsLaunch = (store: Box) => { try { return !store.getItem(SEEN) } catch { return true } }
export const finishLaunch = (store: Box) => { try { store.setItem(SEEN, '1') } catch { /* it just shows again */ } }
