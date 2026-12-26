import { unlock, toggle, muted } from './audio.js'

export const input = { held: false, duck: false, buffer: 0 }
const sound = document.querySelector('#sound')
function mute() {
  toggle()
  sound.textContent = muted ? 'Sound off' : 'Sound on'
}
sound.onclick = mute

const jump = new Set()
const duck = new Set()
function change(keys, id, down) {
  if (down) {
    keys.add(id)
    if (keys === jump) {
      unlock()
      input.buffer = .1
    }
  } else keys.delete(id)
  input.held = jump.size > 0
  input.duck = duck.size > 0
}

function key(event) {
  const down = event.type === 'keydown'
  if (event.code === 'KeyM' && down && !event.repeat) return mute()
  if (!['Space','ArrowUp','ArrowDown'].includes(event.code)) return
  event.preventDefault()
  if (!event.repeat) change(event.code === 'ArrowDown' ? duck : jump, event.code, down)
}
addEventListener('keydown', key)
addEventListener('keyup', key)
addEventListener('blur', () => {
  jump.clear()
  duck.clear()
  Object.assign(input, { held: false, duck: false, buffer: 0 })
})

function bind(target, keys) {
  target.onpointerdown = e => {
    if (e.button !== 0) return
    target.setPointerCapture(e.pointerId)
    change(keys, e.pointerId, true)
  }
  target.onlostpointercapture = e => change(keys, e.pointerId, false)
  target.oncontextmenu = e => e.preventDefault()
}
bind(document.querySelector('canvas'), jump)
bind(document.querySelector('#duck'), duck)
