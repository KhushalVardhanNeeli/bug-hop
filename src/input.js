import { unlock, toggle, muted } from './audio.js'

export const input = { held: false, duck: false, buffer: 0 }
const canvas = document.querySelector('canvas')
const sound = document.querySelector('#sound')
function mute() {
  toggle()
  sound.textContent = muted ? 'Sound off' : 'Sound on'
}
sound.textContent = muted ? 'Sound off' : 'Sound on'
sound.onclick = mute

const jump = new Set()
const duck = new Set()
function change(keys, id, down) {
  if (down) {
    keys.add(id)
    if (keys === jump) {
      canvas.focus({ preventScroll: true })
      unlock()
      input.buffer = .1
    }
  } else keys.delete(id)
  input.held = jump.size > 0
  input.duck = duck.size > 0
}

function key(event) {
  if (event.code === 'Space' && event.target.tagName === 'BUTTON') return
  const down = event.type === 'keydown'
  if (event.code === 'KeyM' && down && !event.repeat) return mute()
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
export function resetInput() {
  jump.clear()
  duck.clear()
  Object.assign(input, { held: false, duck: false, buffer: 0 })
}
addEventListener('blur', resetInput)

function bind(target, keys) {
  target.onpointerdown = e => {
    if (e.button !== 0) return
    target.setPointerCapture(e.pointerId)
    change(keys, e.pointerId, true)
  }
  target.onlostpointercapture = e => change(keys, e.pointerId, false)
  target.oncontextmenu = e => e.preventDefault()
}
bind(canvas, jump)
bind(document.querySelector('#duck'), duck)
