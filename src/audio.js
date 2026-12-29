import { loadMute, saveMute } from './storage.js'

let context, master
export let muted = loadMute()
let paused = false
const voices = new Set()

export function closeAudio() {
  master?.disconnect()
  context?.close().catch(() => {})
  master = context = undefined
  voices.clear()
}

export function silence(value) {
  paused = value
  if (!master) return
  master.gain.value = muted || paused ? 0 : 1
  if (paused) {
    for (const voice of voices) voice.stop()
    context.suspend().catch(() => {})
  } else if (!muted) context.resume().catch(() => {})
}

export function unlock() {
  if (paused || muted || !window.AudioContext) return
  try {
    if (!context) {
      context = new AudioContext()
      master = context.createGain()
      master.connect(context.destination)
    }
    if (context.state === 'suspended') context.resume().catch(() => {})
  } catch { muted = true }
}

export function toggle() {
  muted = !muted
  unlock()
  saveMute(muted)
  silence(paused)
}

function sweep(from, to, duration, volume, type = 'square', delay = 0) {
  if (voices.size >= 8) return
  const start = context.currentTime + delay
  const voice = context.createOscillator()
  const gain = context.createGain()
  voice.type = type
  voice.frequency.setValueAtTime(from, start)
  voice.frequency.exponentialRampToValueAtTime(to, start + duration)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + .004)
  gain.gain.exponentialRampToValueAtTime(.0001, start + duration)
  voice.connect(gain).connect(master)
  voices.add(voice)
  voice.onended = () => {
    voices.delete(voice)
    voice.disconnect()
    gain.disconnect()
  }
  voice.start(start)
  voice.stop(start + duration)
}

export function play(event, multiplier = 1) {
  if (!master || muted || paused) return
  const pitch = 1 + .18 * (multiplier - 1)
  switch (event) {
    case 'near': return sweep(560 * pitch, 840 * pitch, .14, .07, 'sine')
    case 'firefly': return sweep(740 * pitch, 1480 * pitch, .23, .09, 'sine')
    case 'jump': return sweep(330, 990, .2, .075)
    case 'land': return sweep(180, 55, .09, .17, 'triangle')
    case 'post':
      sweep(620, 1240, .32, .1, 'sine')
      return sweep(930, 1860, .4, .06, 'sine', .06)
    case 'milestone':
      sweep(850, 850, .14, .07)
      return sweep(1280, 1280, .23, .06, 'square', .08)
    case 'death': return sweep(340, 43, .34, .13, 'sawtooth')
  }
}
