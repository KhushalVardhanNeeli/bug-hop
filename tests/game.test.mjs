import test from 'node:test'
import assert from 'node:assert/strict'
import { run, advance } from '../src/game.js'

test('distance remains exact beyond safe integers and flashes at hundreds', () => {
  const g = run()
  g.score = 9999999999999999999n
  g.speed = 300
  for (let i = 0; i < 4; i++) advance(g, {buffer:0}, 1/120)
  assert.equal(g.score, 10000000000000000000n)
  assert.ok(g.flash > 0)
  assert.equal(g.speed, 300)
})

import { look } from '../src/art.js'
test('runs change appearance and both eye states are symmetric', () => {
  let previous
  for (let i = 0; i < 200; i++) {
    const skin = look(previous)
    assert.notEqual(skin.id, previous)
    for (const row of [...skin.rows, ...skin.blink]) {
      assert.equal(row.length, 12)
      assert.equal(row, [...row].reverse().join(''))
    }
    previous = skin.id
  }
})

import { overlay } from '../src/ui.js'
test('all three screens render BigInt scores at numeric coordinates', () => {
  const c = {
    createLinearGradient: () => ({ addColorStop() {} }),
    fillRect(...args) { assert.ok(args.every(Number.isFinite)) }
  }
  for (const mode of ['title', 'playing', 'over']) {
    overlay(c, { ...run(), mode, best: 99n, elapsed: 1 })
  }
})
