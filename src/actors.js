import { ink, sprite, look, firefly, hazards, lava } from './art.js'
import { floor } from './world.js'

export const runner = previous => ({ skin: look(previous), x: 78, y: 0, vy: 0, squash: 0, duck: false })

export const jumpWindow = .1

export function landingSoon(p) {
  return p.y > 0 && p.vy < 0 && p.y + p.vy * jumpWindow <= 510 * jumpWindow ** 2
}

function launch(p, input) {
  p.vy = 405
  p.squash = -.12
  p.duck = false
  input.buffer = 0
  return 'jump'
}

export function move(p, input, dt) {
  const airborne = p.y > 0
  p.squash *= .86
  let action
  if (!airborne && !p.vy && input.buffer > 0) action = launch(p, input)
  p.vy -= (p.vy > 0 && !input.held ? 1650 : 1020) * dt
  p.y = Math.max(0, p.y + p.vy * dt)
  if (!p.y) p.vy = 0
  p.duck = !p.y && (input.duck || input.swipe > 0)
  if (input.swipe > 0) input.swipe = Math.max(0, input.swipe - dt)
  if (airborne && !p.y) {
    if (input.buffer > 0) return launch(p, input)
    p.squash = .14
    action = 'land'
  }
  input.buffer = input.buffer > dt + 1e-9 ? input.buffer - dt : 0
  return action
}

export function drawPlayer(c, p, time, idle = false, reduced = false) {
  const { rows, blink, palette } = p.skin
  c.save()
  c.translate(p.x, floor - Math.round(p.y))
  const stretch = reduced || p.duck ? 0 : Math.round(p.squash * 12)
  c.scale((12 + stretch) / 12, p.duck ? .45 : (14 - stretch) / 14)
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

const lights = []
function lightAt(c, radius) {
  const light = c.createRadialGradient(0, 0, 5, 0, 0, radius)
  light.addColorStop(0, '#fff9ae')
  light.addColorStop(.48, '#ffbb5688')
  light.addColorStop(1, '#ffa33800')
  return light
}

export function halo(c, p, glow, night = 0) {
  const x = p.x, y = floor - Math.round(p.y) - (p.duck ? 7 : 15)
  const radius = Math.round(26 + 12 * glow + 9 * night)
  c.translate(x, y)
  c.globalAlpha = .22 + glow * .48 + night * .28
  c.fillStyle = lights[radius] ??= lightAt(c, radius)
  c.fillRect(-radius, -radius, radius*2, radius*2)
  c.translate(-x, -y)
  c.globalAlpha = 1
}

export function spawn(g) {
  const kind = g.intro > 0 ? 0 : Math.floor(Math.random() * hazards.length)
  const pickup = --g.untilFirefly === 0
  if (pickup) g.untilFirefly = 4 + Math.floor(Math.random() * 4)
  const b = g.free.pop() ?? {}
  b.kind = kind
  b.pickup = pickup
  b.rewarded = b.close = false
  b.x = 500
  b.bottom = kind === 2 ? 16 : 0
  b.height = hazards[kind].length * 2
  g.blocks.push(b)
  g.delay = g.intro > 0 ? 2.2 : 1.1 + (300 - g.speed) / 560 + Math.random() * .64
}

const pickupHeight = 90
const reach = 17

function clearance(p, b) {
  const above = p.y - (b.bottom + b.height - 1)
  const below = b.bottom - (p.y + (p.duck ? 12 : 24))
  return Math.max(above, below)
}

export function hit(p, b) {
  return Math.abs(p.x - b.x) < reach && clearance(p, b) < 0
}

export function bonusFor(p, b) {
  const dx = b.x - p.x
  if (b.rewarded) return
  if (Math.abs(dx) < reach) {
    const gap = clearance(p, b)
    if (gap >= 0 && gap <= 5) b.close = true
    if (b.pickup && Math.abs(dx) <= 12 && Math.abs(p.y + 14 - pickupHeight) <= 14) {
      b.pickup = false
      b.rewarded = true
      return 'firefly'
    }
  } else if (dx <= -reach && b.close) {
    b.rewarded = true
    return 'near'
  }
}

export function obstacles(c, g, night) {
  for (const b of g.blocks) {
    const x = Math.round(b.x), y = floor - b.bottom - b.height
    if (b.pickup) firefly(c, x, floor - pickupHeight, g.time, night)
    if (b.kind === 2) {
      c.fillStyle = lava.X
      const wing = Math.sin(g.time * 28) > 0 ? -4 : 6
      for (const side of [-1, 1]) {
        c.fillRect(x + side * 12 - 4, y + wing, 8, 6)
        c.fillRect(x + side * 9 - 2, y + 2, 4, 6)
      }
    }
    if (night > 0) {
      c.globalAlpha = night * .72
      c.fillStyle = '#ffb66e'
      hazards[b.kind].forEach((row, j) => {
        const edge = row.indexOf('X')
        c.fillRect(x - 11 + edge*2, y + j*2 - 1, 22 - edge*4, 4)
      })
      c.globalAlpha = 1
    }
    sprite(c, hazards[b.kind], lava, x - 10, y)
  }
}
