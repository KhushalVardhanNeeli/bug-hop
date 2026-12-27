import { runner, move } from './player.js'
import { spawn, hit, bonusFor } from './obstacles.js'

export function run(previous) {
  return { events: [], clouds: 0, time: 0, player: runner(previous), mode: 'playing', blocks: [], intro: 5, delay: 1.7, speed: 160,
    untilFirefly: 2, popup: null, score: 0n, shown: 0n, fraction: 0, flash: 0, scroll: 0 }
}

function award(g, points) {
  const before = g.score
  g.score += points
  if (before / 100n !== g.score / 100n) {
    g.flash = .36
    g.events.push('milestone')
  }
}

export function togglePause(g) {
  if (g.mode === 'playing') g.mode = 'paused'
  else if (g.mode === 'paused') g.mode = 'playing'
}

export function advance(g, input, dt) {
  if (g.mode === 'paused') return
  g.events.length = 0
  if (g.mode !== 'over') g.clouds = (g.clouds + dt * 3) % 600
  if (g.mode === 'title') {
    g.time += dt
    if (input.buffer > 0) {
      g.mode = 'playing'
      g.time = 0
      input.buffer = 0
    }
    return
  }
  if (g.mode === 'over') {
    g.elapsed += dt
    if (g.elapsed >= .32 && input.buffer > 0) Object.assign(g, run(g.player.skin.id))
    input.buffer = 0
    return
  }

  g.time = (g.time + dt) % (2000 * Math.PI)
  if (g.intro > 0) g.intro = Math.max(0, g.intro - dt)
  else g.speed += (300 - g.speed) * dt / 48
  const distance = g.speed * dt
  g.scroll = (g.scroll + distance) % 48000
  g.fraction += distance
  g.flash = Math.max(0, g.flash - dt)
  if (g.fraction >= 10) {
    g.fraction -= 10
    award(g, 1n)
  }
  if (g.shown < g.score && g.fraction >= 4) g.shown++
  const action = move(g.player, input, dt)
  if (action) g.events.push(action)
  if (g.popup && (g.popup.life -= dt) <= 0) g.popup = null
  g.delay -= dt
  if (g.delay <= 0) spawn(g)
  for (const b of g.blocks) {
    b.x -= g.speed * dt
    if (hit(g.player, b)) {
      g.shown = g.score
      g.mode = 'over'
      g.elapsed = 0
      g.events.push('death')
      break
    }
    const bonus = bonusFor(g.player, b)
    if (bonus) {
      const points = bonus === 'firefly' ? 10n : 5n
      award(g, points)
      g.events.push(bonus)
      g.popup = { points, height: g.player.y, life: .55 }
    }
  }
  if (g.blocks[0]?.x < -20) g.blocks.shift()
}
