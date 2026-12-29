import { jumpWindow, landingSoon } from './player.js'
import { unlock, toggle, muted } from './audio.js'

export const input = { held: false, duck: false, swipe: 0, buffer: 0, cancelLaunch: false }
const canvas = document.querySelector('canvas')
const sound = document.querySelector('#sound')
function updateSoundLabel() {
  sound.textContent = muted ? 'Sound off' : 'Sound on'
}
updateSoundLabel()
sound.onclick = () => {
  toggle()
  updateSoundLabel()
}

const jump = new Set()
const duck = new Set()
function change(keys, id, down) {
  if (down) {
    keys.add(id)
    if (keys === jump) {
      canvas.focus({ preventScroll: true })
      unlock()
      input.buffer = jumpWindow
    }
  } else keys.delete(id)
  input.held = jump.size > 0
  input.duck = duck.size > 0
}

function key(event) {
  if (event.code === 'Space' && event.target.tagName === 'BUTTON') return
  const down = event.type === 'keydown'
  if (event.code === 'KeyM' && down && !event.repeat) return sound.click()
  if (event.target === canvas && ['ArrowLeft','ArrowRight'].includes(event.code)) {
    event.preventDefault()
    return
  }
  if (!['Space','ArrowUp','ArrowDown'].includes(event.code)) return
  event.preventDefault()
  if (!event.repeat) change(event.code === 'ArrowDown' ? duck : jump, event.code, down)
}
addEventListener('keydown', key)
addEventListener('keyup', key)
let gesture
export function resetInput() {
  gesture = undefined
  jump.clear()
  duck.clear()
  Object.assign(input, { held: false, duck: false, swipe: 0, buffer: 0, cancelLaunch: false })
}
addEventListener('blur', resetInput)

canvas.onpointermove = e => {
  if (gesture?.id !== e.pointerId || e.clientY - gesture.y < 16 || e.timeStamp - gesture.time > 110) return
  if (gesture.grounded) input.cancelLaunch = true
  gesture = undefined
  input.buffer = 0
  input.swipe = .55
  change(jump, e.pointerId, false)
  change(duck, e.pointerId, true)
}

function bind(target, keys, game) {
  target.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) return
    target.setPointerCapture(e.pointerId)
    if (keys === jump && e.pointerType === 'touch' && document.body.classList.contains('running')) {
      const p = game.player
      if (!landingSoon(p)) gesture = { id: e.pointerId, y: e.clientY, time: e.timeStamp, grounded: !p.y && !p.vy }
    }
    change(keys, e.pointerId, true)
  }
  target.onlostpointercapture = e => {
    if (gesture?.id === e.pointerId) gesture = undefined
    change(jump, e.pointerId, false)
    change(duck, e.pointerId, false)
  }
  target.oncontextmenu = e => e.preventDefault()
}
export function bindControls(game) {
  bind(canvas, jump, game)
  const button = document.querySelector('#duck')
  bind(button, duck, game)
  return () => {
    removeEventListener('keydown', key)
    removeEventListener('keyup', key)
    removeEventListener('blur', resetInput)
    canvas.onpointermove = sound.onclick = null
    for (const t of [canvas, button]) t.onpointerdown = t.onlostpointercapture = t.oncontextmenu = null
  }
}
