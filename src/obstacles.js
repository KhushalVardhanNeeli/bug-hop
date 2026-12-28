import { firefly, hazards, lava, sprite } from './art.js'
import { floor } from './world.js'

export function spawn(g) {
  const kind = g.intro > 0 ? 0 : Math.floor(Math.random() * hazards.length)
  // Tie the pickup to a safe full jump rather than asking for an extra jump.
  const pickup = --g.untilFirefly === 0
  if (pickup) g.untilFirefly = 4 + Math.floor(Math.random() * 4)
  g.blocks.push({ kind, pickup, x: 500, bottom: kind === 2 ? 16 : 0, height: hazards[kind].length * 2 })
  // At the cap a full jump takes .79 s, leaving at least .31 s to recover.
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

// Evaluate only after collision detection. Wait until the trailing edge clears
// before rewarding a close pass, even if the runner came close on the way up.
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
    // A thin warm rim separates the dark outline from the woods at night.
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
