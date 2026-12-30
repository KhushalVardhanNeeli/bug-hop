import { floor } from './world.js'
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

export const motes = []
const free = []
const sparksColor = ['#ff6161','#ffdb50','#ffffff']
function emit(ember,x,y,vx,vy,life,color) {
  const m = free.pop() ?? {}
  m.ember = ember
  m.x = x
  m.y = y
  m.vx = vx
  m.vy = vy
  m.life = life
  m.color = color
  motes.push(m)
}

let dust = 0, ember = 0
export function effects(g, dt, reduced = false) {
  for (let i = motes.length - 1; i >= 0; i--) {
    const m = motes[i]
    m.x += m.vx * dt
    m.y += m.vy * dt
    if (!m.ember) m.vy += 340 * dt
    m.life -= dt
    if (m.life <= 0) {
      free.push(m)
      const last = motes.pop()
      if (last !== m) motes[i] = last
    }
  }
  const p = g.player
  ember -= dt
  if (!reduced && g.mode === 'playing' && g.glow > .05 && ember <= 0) {
    ember = .14 - .08 * g.glow
    emit(true, p.x - 8, floor - p.y - (p.duck ? 6 : 13),
      -80, -14 - Math.random() * 26, .28,
      Math.random() < .5 ? '#ffad4a' : '#fff6ac'
    )
  }
  const burst = g.events.includes('death')
  const bonus = g.events.includes('near') || g.events.includes('firefly')
  const post = g.events.includes('post')
  const sparks = post || bonus || g.events.includes('milestone')
  dust -= dt
  const step = g.mode === 'playing' && !p.y && dust <= 0
  if (step) dust = .08
  const count = reduced ? (bonus ? 3 : 0) : burst ? 26 : post ? 18 : sparks ? 12 : g.events.length ? 4 : step ? 1 : 0
  for (let i = 0; i < count; i++) {
    const bright = burst || sparks
    emit(false, p.x - (bright ? 0 : 10), floor - p.y - (bright ? 15 : 4),
      bright ? Math.random()*280-140 : -30-Math.random()*75,
      -Math.random()*(bright ? 170 : 60),
      (bright ? .32 : .09) + Math.random()*.1,
      post ? (i % 2 ? '#ffcf63' : '#fffcdc') : bonus ? (i % 2 ? '#caff52' : '#ffffd1') : bright ? sparksColor[i%3] : '#ffedac'
    )
  }
}

export function particles(c, light) {
  for (let i = 0; i < motes.length; i += light ? 2 : 1) {
    const m = motes[i]
    c.fillStyle = m.color
    const size = Math.ceil(m.life*10)
    c.fillRect(Math.round(m.x), Math.round(m.y), size, size)
  }
}
