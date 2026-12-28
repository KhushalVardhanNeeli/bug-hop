import { floor } from './world.js'

export const motes = []
let dust = 0, ember = 0
export function effects(g, dt, reduced = false) {
  for (let i = motes.length - 1; i >= 0; i--) {
    const m = motes[i]
    m.x += m.vx * dt
    m.y += m.vy * dt
    if (!m.ember) m.vy += 340 * dt
    m.life -= dt
    if (m.life <= 0) motes.splice(i, 1)
  }
  const p = g.player
  ember -= dt
  if (!reduced && g.mode === 'playing' && g.glow > .05 && ember <= 0) {
    ember = .14 - .08 * g.glow
    motes.push({
      ember: true, x: p.x - 8, y: floor - p.y - (p.duck ? 6 : 13),
      vx: -80, vy: -14 - Math.random() * 26, life: .28,
      color: Math.random() < .5 ? '#ffad4a' : '#fff6ac'
    })
  }
  const burst = g.events.includes('death')
  const bonus = g.events.includes('near') || g.events.includes('firefly')
  const post = g.events.includes('post')
  const sparks = post || bonus || g.events.includes('milestone')
  dust -= dt
  const step = g.mode === 'playing' && !p.y && dust <= 0
  if (step) dust = .08
  const count = reduced ? (bonus ? 3 : 0) : burst ? 26 : post ? 18 : sparks ? 12 : g.events.length ? 4 : step ? 1 : 0
  for (let i = 0; i < count; i++) {
    const bright = burst || sparks
    motes.push({
      x: p.x - (bright ? 0 : 10), y: floor - p.y - (bright ? 15 : 4),
      vx: bright ? Math.random()*280-140 : -30-Math.random()*75,
      vy: -Math.random()*(bright ? 170 : 60),
      life: (bright ? .32 : .09) + Math.random()*.1,
      color: post ? (i % 2 ? '#ffcf63' : '#fffcdc') : bonus ? (i % 2 ? '#caff52' : '#ffffd1') : bright ? ['#ff6161','#ffdb50','#ffffff'][i%3] : '#ffedac'
    })
  }
}

export function particles(c) {
  for (const m of motes) {
    c.fillStyle = m.color
    const size = Math.ceil(m.life*10)
    c.fillRect(Math.round(m.x), Math.round(m.y), size, size)
  }
}
