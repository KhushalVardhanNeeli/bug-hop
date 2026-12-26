import { unlock, toggle } from './audio.js'

export const input = { held: false, duck: false, buffer: 0 }
const jumps = ['Space', 'ArrowUp']
function key(event) {
  const down = event.type === 'keydown'
  if (event.code === 'KeyM' && down && !event.repeat) return toggle()
  if (jumps.includes(event.code)) {
    if (down) unlock()
    input.held = down
    if (down && !event.repeat) input.buffer = .1
  } else if (event.code === 'ArrowDown') input.duck = down
  else return
  event.preventDefault()
}
addEventListener('keydown', key)
addEventListener('keyup', key)
addEventListener('blur', () => Object.assign(input, { held: false, duck: false, buffer: 0 }))
