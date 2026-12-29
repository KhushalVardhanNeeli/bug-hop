import test from 'node:test'
import assert from 'node:assert/strict'
import { move, runner, landingSoon, jumpWindow } from '../src/player.js'
import { effects, motes } from '../src/particles.js'

const dt = 1 / 120
test('a press in the final 100 ms launches exactly once on contact', () => {
  for (const ticks of [1, 6, 12, 13]) {
    const p = runner()
    p.vy = -300
    const t = ticks * dt
    p.y = 300 * t + 510 * t * t
    assert.equal(landingSoon(p), ticks <= 12)
    const input = { buffer: jumpWindow, held: true }
    for (let i = 1; i < ticks; i++) assert.equal(move(p, input, dt), undefined)
    assert.equal(move(p, input, dt), ticks <= 12 ? 'jump' : 'land')
    assert.equal(input.buffer, 0)
    assert.equal(move(p, input, dt), undefined)
    assert.equal(p.y > 0, ticks <= 12)
  }
})

test('landing dust is short lived and suppressed with reduced motion', () => {
  const g = { player: runner(), events: ['land'], mode: 'playing' }
  effects(g, dt, true)
  assert.equal(motes.length, 0)
  effects(g, dt)
  assert.equal(motes.length, 4)
  effects({ ...g, events: [] }, .25, true)
  assert.equal(motes.length, 0)
})
