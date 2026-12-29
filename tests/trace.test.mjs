import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { run, advance } from '../src/game.js'
import { effects, motes } from '../src/particles.js'

// Golden trace recorded against 819a4b4, including the effects RNG stream.
test('five seeded minutes match original spawns, speed and rewards', t => {
  let seed = 123
  t.mock.method(Math, 'random', () => (seed = seed * 16807 % 2147483647) / 2147483647)
  const trace = createHash('sha256')
  const g = run()
  const particles = new Set(), blocks = new Set(), popups = new Set()
  const input = { held: true, buffer: 0 }
  for (let tick = 0; tick < 36000; tick++) {
    const b = g.blocks[0]
    input.duck = b?.kind === 2 && !b.pickup
    if (b && !input.duck && b.x > 78 && b.x - 78 <= g.speed * .39 && !g.player.y) input.buffer = .1
    advance(g, input, 1/120)
    effects(g, 1/120)
    for (const mote of motes) particles.add(mote)
    for (const block of g.blocks) blocks.add(block)
    if (g.popup) popups.add(g.popup)
    assert.equal(g.mode, 'playing')
    const last = g.blocks.at(-1)
    if (last?.x > 497) trace.update([tick, last.kind, last.pickup, g.delay].join(','))
    trace.update([g.speed, g.distance, g.score, g.shown, g.multiplier, ...g.events].join(',') + '\n')
  }
  assert.deepEqual([g.nearMisses, g.fireflies, g.score], [45, 37, 9389n])
  assert.deepEqual([particles.size, blocks.size, popups.size], [31, 2, 1])
  assert.equal(trace.digest('hex'), 'd4773b48a4be85b406c923130c5a1669e262f7dbf7e2e9817c451d3fa932f406')
})
