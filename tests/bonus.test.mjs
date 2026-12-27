import test from 'node:test'
import assert from 'node:assert/strict'
import { run, advance } from '../src/game.js'
import { spawn } from '../src/obstacles.js'
import { hazards } from '../src/art.js'

const dt = 1/120

function approach(speed, kind, pickup = true) {
  const g = run()
  g.speed = speed
  g.delay = 10
  g.intro = 0
  g.blocks.push({ kind, pickup, x: g.player.x + speed*.39,
    bottom: kind === 2 ? 16 : 0, height: hazards[kind].length*2 })
  return g
}

test('a full jump clears each hazard and collects one firefly at every integer speed', () => {
  for (let speed = 160; speed <= 300; speed++) {
    for (let kind = 0; kind < hazards.length; kind++) {
      const g = approach(speed, kind)
      const keys = { buffer: .1, held: true }
      let collected = 0
      for (let i=0; i<120; i++) {
        advance(g, keys, dt)
        if (g.events.includes('firefly')) {
          assert.equal(g.popup.points, 10n)
          collected++
        }
      }
      assert.equal(g.mode, 'playing')
      assert.equal(collected, 1)
      assert.equal(g.score, BigInt(Math.floor(g.scroll/10)) + 10n)
    }
  }
})

test('pickup spacing leaves at least three ordinary obstacles in between', () => {
  const g = run()
  let last = 0
  for (let i=1; i<=100; i++) {
    spawn(g)
    const b = g.blocks.pop()
    if (i === 2) assert.ok(b.pickup)
    if (!b.pickup) continue
    if (last) assert.ok(i-last >= 4 && i-last <= 7)
    last = i
  }
})

test('a duck earns +5 only after passing a flyer and can cross a milestone', () => {
  const g = approach(180, 2)
  g.blocks[0].x = g.player.x
  g.score = 97n
  const keys = { duck: true, buffer: 0 }
  advance(g, keys, dt)
  assert.equal(g.score, 97n)
  while (g.blocks[0].x > g.player.x-17) advance(g, keys, dt)
  assert.ok(g.events.includes('near') && g.events.includes('milestone'))
  assert.equal(g.popup.points, 5n)
  for (let i=0; i<100; i++) advance(g, keys, dt)
  assert.equal(g.popup, null)
  assert.equal(g.score, 102n + BigInt(Math.floor(g.scroll/10)))
  assert.equal(g.mode, 'playing')
})

test('collisions and generous clearance do not receive near-miss points', () => {
  for (const jump of [false,true]) {
    const g = approach(160, 0, false)
    const keys = { held:true, buffer:jump ? .1 : 0 }
    for (let i=0; i<120; i++) advance(g, keys, dt)
    assert.equal(g.mode, jump ? 'playing' : 'over')
    assert.equal(g.score, BigInt(Math.floor(g.scroll/10)))
  }
})
