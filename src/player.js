import { ink, sprite, look } from './art.js'
import { floor } from './world.js'

export const runner = previous => ({ skin: look(previous), x: 78, y: 0, vy: 0, squash: 0, duck: false })

export function move(p, input, dt) {
  const airborne = p.y > 0
  p.squash *= .86
  if (!p.y && input.buffer > 0) {
    p.vy = 405
    p.squash = -.24
    input.buffer = 0
  }
  input.buffer -= dt
  p.vy -= (p.vy > 0 && !input.held ? 1650 : 1020) * dt
  p.y = Math.max(0, p.y + p.vy * dt)
  if (!p.y) p.vy = 0
  p.duck = !p.y && (input.duck || input.swipe > 0)
  if (input.swipe > 0) input.swipe = Math.max(0, input.swipe - dt)
  if (airborne && !p.y) {
    p.squash = .3
    return 'land'
  }
  if (!airborne && p.y) return 'jump'
}

export function drawPlayer(c, p, time, idle = false) {
  const { rows, blink, palette } = p.skin
  c.save()
  c.translate(p.x, floor - Math.round(p.y))
  c.scale(1 + p.squash, p.duck ? .45 : 1 - p.squash)
  // Two loose glass beads bob behind the lantern as it runs.
  for (let i = 0; i < 2; i++) {
    const x = -15 - i * 7
    const y = -8 + Math.round(Math.sin(time * (idle ? 4 : 20) - i) * (2 + i))
    c.fillStyle = palette.G
    c.fillRect(x - 1, y - 3, 2, 6)
    c.fillRect(x - 3, y - 1, 6, 2)
    c.fillStyle = palette.W
    c.fillRect(x - 1, y - 1, 2, 2)
  }
  sprite(c, idle && time % 3 > 2.84 ? blink : rows, palette, -12, -28)
  c.fillStyle = ink
  const stride = !idle && !p.y && Math.sin(time * 27) > 0
  c.fillRect(-8, stride ? -6 : -4, 6, 4)
  c.fillRect(2, stride || idle ? -4 : -6, 6, 4)
  c.restore()
}
