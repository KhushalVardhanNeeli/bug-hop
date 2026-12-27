let context, master
export let muted = false

export function unlock() {
  if (muted || !window.AudioContext) return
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
  if (master) master.gain.value = muted ? 0 : 1
}

function sweep(from, to, duration, volume, type = 'square', delay = 0) {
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
  voice.start(start)
  voice.stop(start + duration)
}

export function play(event) {
  if (!master || muted) return
  switch (event) {
    case 'firefly': return sweep(740, 1480, .23, .09, 'sine')
    case 'jump': return sweep(330, 990, .2, .075)
    case 'land': return sweep(180, 55, .09, .17, 'triangle')
    case 'milestone':
      sweep(850, 850, .14, .07)
      return sweep(1280, 1280, .23, .06, 'square', .08)
    case 'death': return sweep(340, 43, .34, .13, 'sawtooth')
  }
}
