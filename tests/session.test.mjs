import test from 'node:test'
import assert from 'node:assert/strict'
import { createClock, isEmbed, pauseKey } from '../src/session.js'
import { run, advance, togglePause } from '../src/game.js'

test('only the embed=1 parameter requests canvas-only mode', () => {
  for (const query of ['', '?embed', '?embed=0', '?embed=true', '?noembed=1', '?embed=10']) {
    assert.equal(isEmbed(query), false)
  }
  assert.ok(isEmbed('?embed=1'))
  assert.ok(isEmbed('?from=work&embed=1&other=2'))
})

test('hiding freezes the run and resuming starts with no catch-up', () => {
  const game = run()
  const input = { buffer: 0 }
  const clock = createClock(dt => advance(game, input, dt))
  clock.tick(0)
  clock.tick(50)
  assert.ok(game.time > 0)
  const before = structuredClone(game)

  clock.setVisible(false)
  assert.equal(clock.tick(100), false)
  assert.equal(clock.tick(150), false)
  assert.deepEqual(game, before)
  clock.setVisible(true)
  assert.equal(clock.tick(200), true)
  assert.deepEqual(game, before)
  clock.tick(250)
  assert.ok(Math.abs(game.time - before.time - .05) < 1e-9)
})

test('a long gap in frame callbacks never moves the player through a hazard', () => {
  let steps = 0
  const clock = createClock(() => steps++)
  clock.tick(0)
  clock.tick(5000)
  assert.equal(steps, 0)
  clock.tick(5010)
  assert.equal(steps, 1)
})

test('manual pause survives hide and show without moving or resetting the run', () => {
  const g = run()
  const keys = { buffer: .1, held:true }
  const clock = createClock(dt => advance(g,keys,dt))
  clock.tick(0)
  clock.tick(50)
  togglePause(g)
  const frozen = structuredClone(g)
  clock.setVisible(false)
  clock.tick(100)
  clock.setVisible(true)
  clock.tick(1000)
  clock.tick(1050)
  assert.deepEqual(g, frozen)
  togglePause(g)
  clock.tick(1100)
  assert.ok(g.player.y > frozen.player.y)
  for (const mode of ['over','title']) {
    g.mode = mode
    togglePause(g)
    assert.equal(g.mode, mode)
  }
})

test('Escape belongs to the host in embed mode and P works in either view', () => {
  for (const embedded of [true, false]) {
    assert.equal(pauseKey({ key: 'Escape' }, embedded), !embedded)
    assert.ok(pauseKey({ code: 'KeyP' }, embedded))
    assert.equal(pauseKey({ code: 'KeyP', repeat: true }, embedded), false)
    assert.equal(pauseKey({ key: 'Escape', repeat: true }, embedded), false)
  }
})
