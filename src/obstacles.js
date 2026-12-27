import { hazards, lava, sprite } from './art.js'
import { floor } from './world.js'

export function spawn(g) {
  const kind = g.intro > 0 ? 0 : Math.floor(Math.random() * hazards.length)
  g.blocks.push({ kind, x: 500, bottom: kind === 2 ? 16 : 0, height: hazards[kind].length * 2 })
  // At the cap a full jump takes .79 s, leaving at least .31 s to recover.
  g.delay = g.intro > 0 ? 2.2 : 1.1 + (300 - g.speed) / 560 + Math.random() * .64
}

export function hit(p, b) {
  return Math.abs(p.x - b.x) < 17 && p.y < b.bottom + b.height - 1 &&
    p.y + (p.duck ? 12 : 24) > b.bottom
}

export function obstacles(c, g) {
  for (const b of g.blocks) {
    const x = Math.round(b.x), y = floor - b.bottom - b.height
    if (b.kind === 2) {
      c.fillStyle = lava.X
      const wing = Math.sin(g.time * 28) > 0 ? -4 : 6
      for (const side of [-1, 1]) {
        c.fillRect(x + side * 12 - 4, y + wing, 8, 6)
        c.fillRect(x + side * 9 - 2, y + 2, 4, 6)
      }
    }
    sprite(c, hazards[b.kind], lava, x - 10, y)
  }
}
