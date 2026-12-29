import { jumpWindow, landingSoon } from './player.js'
import { unlock, toggle, muted } from './audio.js'

export const input = { held: false, duck: false, swipe: 0, buffer: 0 }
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
function cancelGesture() {
  if (gesture) clearTimeout(gesture.timer)
  gesture = undefined
}

export function resetInput() {
  cancelGesture()
  jump.clear()
  duck.clear()
  Object.assign(input, { held: false, duck: false, swipe: 0, buffer: 0 })
}
addEventListener('blur', resetInput)

// Give a downward swipe a brief window to claim the gesture before a
// sustained press becomes a held jump. Quick taps jump on release.
// In the final descent, waiting for a swipe would outlast the jump buffer.
function beginTouch(e, game) {
  if (landingSoon(game.player)) return change(jump, e.pointerId, true)
  const id = e.pointerId
  const timer = setTimeout(() => {
    gesture = undefined
    change(jump, id, true)
  }, 110)
  gesture = { id, startY: e.clientY, timer }
}

canvas.onpointermove = e => {
  if (gesture?.id !== e.pointerId || e.clientY - gesture.startY < 16) return
  cancelGesture()
  input.swipe = .55
  change(duck, e.pointerId, true)
}

function bind(target, keys, game) {
  target.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) return
    target.setPointerCapture(e.pointerId)
    if (keys === jump && e.pointerType === 'touch' && document.body.classList.contains('running')) {
      beginTouch(e, game)
    } else change(keys, e.pointerId, true)
  }
  target.onpointerup = e => {
    if (gesture?.id === e.pointerId) {
      cancelGesture()
      change(jump, e.pointerId, true)
    }
  }
  target.onlostpointercapture = e => {
    if (gesture?.id === e.pointerId) cancelGesture()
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
    for (const t of [canvas, button]) t.onpointerdown = t.onpointerup = t.onlostpointercapture = t.oncontextmenu = null
  }
}
