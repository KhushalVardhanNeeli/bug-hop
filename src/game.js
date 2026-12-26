import { runner, move } from './player.js'
import { spawn, hit } from './obstacles.js'

export function run() {
  return { time: 0, player: runner(), mode: 'playing', blocks: [], delay: .4, speed: 160 }
}

export function advance(g, input, dt) {
  if (g.mode === 'over') {
    g.elapsed += dt
    if (g.elapsed >= .32 && input.buffer > 0) Object.assign(g, run())
    input.buffer = 0
    return
  }

  g.time += dt
  move(g.player, input, dt)
  g.delay -= dt
  if (g.delay <= 0) spawn(g)
  for (const b of g.blocks) {
    b.x -= g.speed * dt
    if (hit(g.player, b)) {
      g.mode = 'over'
      g.elapsed = 0
    }
  }
  if (g.blocks[0]?.x < -20) g.blocks.shift()
}
