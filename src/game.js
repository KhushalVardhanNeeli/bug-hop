import { runner, move } from './player.js'
import { spawn, hit, bonusFor } from './obstacles.js'

export function run(previous, { best = 0n, bestDistance = null } = {}) {
  return { events: [], clouds: 0, time: 0, player: runner(previous), mode: 'playing', blocks: [], free: [], reward: {}, intro: 5, delay: 1.7, speed: 160,
    best, bestDistance, marker: bestDistance, passed: false, distance: 0n,
    multiplier: 1, streakLeft: 0, glow: 0, fireflies: 0, nearMisses: 0,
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

function reward(g, bonus) {
  const pickup = bonus === 'firefly'
  if (pickup) g.fireflies++
  else g.nearMisses++
  g.multiplier = g.streakLeft > 0 ? Math.min(3, g.multiplier + 1) : 1
  g.streakLeft = 3.5
  const points = (pickup ? 10n : 5n) * BigInt(g.multiplier)
  award(g, points)
  g.events.push(bonus)
  g.popup = g.reward
  g.popup.points = points
  g.popup.height = g.player.y
  g.popup.life = .55
}

function cool(g, dt) {
  g.streakLeft = Math.max(0, g.streakLeft - dt)
  if (g.streakLeft < 1e-9) {
    g.streakLeft = 0
    g.multiplier = 1
  }
  const target = (g.multiplier - 1) / 2
  const step = dt * (target > g.glow ? 4 : 1.5)
  g.glow += Math.max(-step, Math.min(step, target - g.glow))
}

export function pixels(g) {
  return g.distance + BigInt(Math.floor(g.fraction))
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
    if (g.elapsed >= .32 && input.buffer > 0) Object.assign(g, run(g.player.skin.id, g))
    input.buffer = 0
    return
  }

  cool(g, dt)
  g.time = (g.time + dt) % (2000 * Math.PI)
  if (g.intro > 0) g.intro = Math.max(0, g.intro - dt)
  else g.speed += (300 - g.speed) * dt / 48
  const distance = g.speed * dt
  g.scroll = (g.scroll + distance) % 48000
  g.fraction += distance
  g.flash = Math.max(0, g.flash - dt)
  if (g.fraction >= 10) {
    g.distance += 10n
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
      if (g.score > g.best) {
        g.best = g.score
        g.bestDistance = pixels(g)
        g.events.push('save')
      }
      g.events.push('death')
      break
    }
    const bonus = bonusFor(g.player, b)
    if (bonus) reward(g, bonus)
  }
  if (!g.passed && g.marker !== null && g.mode === 'playing' && pixels(g) > g.marker) {
    g.passed = true
    g.events.push('post')
  }
  if (g.blocks[0]?.x < -20) g.free.push(g.blocks.shift())
}

export function isEmbed(search) {
  return new URLSearchParams(search).get('embed') === '1'
}

export function pauseKey(event, embedded) {
  return !event.repeat && (event.code === 'KeyP' || (!embedded && event.key === 'Escape'))
}

// Start a fresh timing interval whenever the page or the frame becomes visible.
export function createClock(update) {
  const step = 1 / 120
  let last
  let pending = 0
  let visible = true

  return {
    setVisible(value) {
      visible = value
      if (!visible) last = undefined
    },
    tick(now) {
      if (!visible) return false
      const elapsed = (now - (last ?? now)) / 1000
      last = now
      // Some browsers suspend iframe callbacks before reporting visibility.
      if (elapsed < .25) pending += Math.min(.1, elapsed)
      while (pending >= step) {
        update(step)
        pending -= step
      }
      return true
    }
  }
}
