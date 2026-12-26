// Christmas music made on the phone: old carols that belong to everyone, played as soft bells. No audio files.

/** Each note is "name+octave:beats". "Jingle Bells" (1857), "We Wish You a Merry Christmas" and "Deck the Halls" (traditional). */
export const CAROLS: { beat: number; notes: string }[] = [
  { beat: 0.3, notes: 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' +
    'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4' },
  { beat: 0.38, notes: 'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3' },
  { beat: 0.34, notes: 'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2' },
]

const STEPS: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }
const REST = 1.2 // seconds between one carol and the next

export type Note = { at: number; freq: number; length: number }

/** The whole set as one timeline, in seconds. */
export function carolNotes(): Note[] {
  const notes: Note[] = []
  let at = 0
  for (const carol of CAROLS) {
    for (const word of carol.notes.split(' ')) {
      const [, name, octave, beats] = /^([A-G]#?)(\d):([\d.]+)$/.exec(word)!
      const length = Number(beats) * carol.beat
      notes.push({ at, freq: 440 * 2 ** ((STEPS[name] - 9) / 12 + Number(octave) - 4), length })
      at += length
    }
    at += REST
  }
  return notes
}

/** The first note of carol number `i`, so a round can begin with any of them. */
export const carolStart = (i: number) => CAROLS.slice(0, i).reduce((n, c) => n + c.notes.split(' ').length, 0)

const LOUD = 0.09, QUIET = 0.015
let audio: AudioContext | undefined
let out: GainNode | undefined
let timer: ReturnType<typeof setInterval> | undefined

function bell(to: AudioNode, at: number, freq: number, length: number) {
  for (const [times, loud] of [[1, 1], [2, 0.25]]) {
    const tone = audio!.createOscillator(), gain = audio!.createGain()
    tone.frequency.value = freq * times
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(loud, at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, at + length + 0.25)
    tone.connect(gain).connect(to)
    tone.start(at)
    tone.stop(at + length + 0.3)
  }
}

/** Call from a tap: phones only allow sound that starts from one. */
export function startMusic(carol = 0, loud = LOUD) {
  if (timer) { void audio?.resume(); return }
  try {
    audio ??= new AudioContext()
    void audio.resume()
    out = audio.createGain()
    out.gain.value = loud
    out.connect(audio.destination)
    const notes = carolNotes(), round = notes[notes.length - 1].at + notes[notes.length - 1].length + REST
    let next = carolStart(carol), begun = audio.currentTime + 0.1 - notes[next].at
    // notes are handed to the phone a second or two ahead, so a busy screen cannot make them stumble
    const fill = () => {
      while (begun + notes[next].at < audio!.currentTime + 1.5) {
        if (begun + notes[next].at >= audio!.currentTime) bell(out!, begun + notes[next].at, notes[next].freq, notes[next].length)
        if (++next === notes.length) { next = 0; begun += round }
      }
    }
    fill()
    timer = setInterval(fill, 500)
  } catch { /* no sound on this phone */ }
}

export function stopMusic() {
  clearInterval(timer)
  timer = undefined
  out?.disconnect()
}

export const pauseMusic = () => { void audio?.suspend() }

/** Turns the music down for a moment, so the drum and the caller are heard. */
export function hushMusic(seconds = 3.5) {
  if (!audio || !out) return
  const now = audio.currentTime
  out.gain.cancelScheduledValues(now)
  out.gain.setTargetAtTime(QUIET, now, 0.05)
  out.gain.setTargetAtTime(LOUD, now + seconds, 0.4)
}
