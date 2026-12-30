import test from 'node:test'
import assert from 'node:assert/strict'
import { run, advance, pixels } from '../src/game.js'
import { loadRecord, save } from '../src/storage.js'

const dt = 1 / 120
test('without storage a record survives retry and celebrates exactly once at its distance', () => {
  assert.equal(typeof localStorage, 'undefined')
  const g = run(undefined, loadRecord())
  const keys = { buffer: 0 }
  g.score = 30n
  g.fireflies = 2
  g.nearMisses = 1
  while (g.mode === 'playing') advance(g, keys, dt)
  assert.ok(g.events.includes('save'))
  assert.equal(g.best, g.score)
  const distance = pixels(g)
  assert.equal(g.bestDistance, distance)
  assert.ok(g.best * 10n > distance)
  assert.doesNotThrow(() => save(g.best, distance))
  g.elapsed = .4
  advance(g, { buffer: .1 }, dt)
  assert.equal(g.marker, distance)
  assert.deepEqual([g.fireflies, g.nearMisses], [0, 0])
  g.delay = 20
  let celebrations = 0
  for (let i=0; i<900; i++) {
    advance(g, keys, dt)
    if (g.events.includes('post')) {
      celebrations++
      assert.ok(pixels(g) > distance && pixels(g) <= distance + 2n)
      assert.ok(g.score < g.best)
    }
  }
  assert.equal(celebrations, 1)
  assert.equal(g.score, pixels(g) / 10n)
})

test('post remains ahead through a scenery wrap and never celebrates a collision', () => {
  const g = run(undefined, {best: 6000n, bestDistance: 48000n})
  Object.assign(g, { scroll: 47999, distance: 47990n, fraction: 9 })
  advance(g, {buffer:0}, dt)
  assert.ok(g.scroll < 1 && !g.passed)
  g.blocks.push({ x:g.player.x, bottom:0, height:16 })
  advance(g, {buffer:0}, dt)
  assert.equal(g.mode, 'over')
  assert.ok(!g.events.includes('post'))
})

test('a tie keeps the saved distance and does not signal a new best', () => {
  const g = run(undefined, { best: 42n, bestDistance: 420n })
  g.score = 42n
  g.blocks.push({ x: g.player.x, bottom: 0, height: 16 })
  advance(g, { buffer: 0 }, dt)
  assert.equal(g.mode, 'over')
  assert.equal(g.bestDistance, 420n)
  assert.deepEqual(g.events, ['death'])
})
