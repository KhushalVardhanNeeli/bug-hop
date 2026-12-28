import test from 'node:test'
import assert from 'node:assert/strict'
import { run, advance } from '../src/game.js'
import { look, lantern, skinCount } from '../src/art.js'
import { overlay } from '../src/ui.js'
import { runner, move } from '../src/player.js'
import { hit } from '../src/obstacles.js'
import { hazards } from '../src/art.js'

test('distance remains exact beyond safe integers and flashes at hundreds', () => {
  const g = run()
  g.score = 9999999999999999999n
  g.speed = 300
  for (let i = 0; i < 4; i++) advance(g, {buffer:0}, 1/120)
  assert.equal(g.score, 10000000000000000000n)
  assert.ok(g.flash > 0)
  assert.equal(g.speed, 300)
})

test('all lanterns have distinct mirrored art and matching blink frames', () => {
  const designs = new Set()
  for (let id = 0; id < skinCount; id++) {
    const skin = lantern(id)
    assert.notEqual(look(id).id, id)
    assert.notDeepEqual(skin.rows, skin.blink)
    for (const row of [...skin.rows, ...skin.blink]) {
      assert.equal(row.length, 12)
      assert.equal(row, [...row].reverse().join(''))
      for (const key of row) assert.ok(key === '.' || skin.palette[key])
    }
    designs.add(JSON.stringify([skin.rows, skin.palette]))
  }
  assert.equal(designs.size, 40)
})

test('all four screens render BigInt scores at numeric coordinates', () => {
  const c = {
    createLinearGradient: () => ({ addColorStop() {} }),
    fillRect(...args) { assert.ok(args.every(Number.isFinite)) }
  }
  for (const mode of ['title', 'playing', 'paused', 'over']) {
    for (const touch of [true, false]) {
      overlay(c, { ...run(), mode, best: 99n, multiplier: 3, elapsed: 1 }, false, touch)
    }
  }
})

const dt = 1/120

test('taps and held jumps can clear all hazards across the speed curve', () => {
  for (let speed = 160; speed <= 300; speed += 5) {
    for (const [kind, rows] of hazards.entries()) {
      for (const held of [false,true]) {
        const p = runner()
        const keys = { held, buffer: .1 }
        const lead = held ? .39 : .265
        const b = { x: p.x + speed*lead, height: rows.length*2, bottom: kind === 2 ? 16 : 0 }
        for (let i = 0; i < 120; i++) {
          move(p,keys,dt)
          b.x -= speed*dt
          assert.ok(!hit(p,b), JSON.stringify({ speed,kind,held,i }))
        }
        assert.equal(p.y,0)
      }
    }
  }
})

test('ducking clears a flyer but still hits a block', () => {
  const p = runner()
  const b = { x:p.x, bottom:16, height:14 }
  assert.ok(hit(p,b))
  move(p,{duck:true,buffer:0},dt)
  assert.ok(!hit(p,b))
  assert.ok(hit(p,{ ...b, bottom:0 }))
})

test('one-button play survives an hour with bounded obstacle count', () => {
  const g = run()
  const input = { held:true, buffer:0 }
  for (let i=0; i<3600*120; i++) {
    const b = g.blocks[0]
    if (b && b.x > g.player.x && b.x - g.player.x <= g.speed*.39 && !g.player.y) input.buffer = .1
    advance(g,input,dt)
    assert.equal(g.mode,'playing')
    assert.ok(g.blocks.length <= 4)
  }
  assert.ok(g.speed <= 300 && g.speed > 299)
  assert.ok(g.score > 100000n)
})

test('restart waits for the burst and keeps the record', () => {
  const g = { ...run(), mode:'over', elapsed:0, best:70n }
  const input = { buffer:.1 }
  for (let i=0; i<45; i++) advance(g,input,dt)
  assert.equal(g.mode,'over')
  input.buffer = .1
  advance(g,input,dt)
  assert.equal(g.mode,'playing')
  assert.equal(g.score,0n)
  assert.equal(g.best,70n)
})

test('the opening holds the starting speed and gives over four seconds before danger', () => {
  const g = run()
  const keys = { buffer: 0, held: true }
  for (let i = 0; i < 600; i++) {
    if (i === 460) keys.buffer = .1
    advance(g, keys, dt)
    if (i < 480) assert.ok(g.blocks.every(b => b.x > g.player.x + 17))
    assert.ok(g.blocks.every(b => b.kind === 0))
    assert.equal(g.speed, 160)
  }
  assert.equal(g.mode, 'playing')
  for (let i = 0; i < 10; i++) advance(g, keys, dt)
  assert.ok(g.speed > 160)
})

test('a released swipe ducks briefly, and a jump still takes priority', () => {
  const p = runner()
  const keys = { swipe: .55, duck:false, buffer:0 }
  for (let i=0; i<60; i++) move(p,keys,dt)
  assert.ok(p.duck)
  for (let i=0; i<10; i++) move(p,keys,dt)
  assert.equal(p.duck,false)
  keys.swipe = .55
  keys.buffer = .1
  move(p,keys,dt)
  assert.ok(!p.duck && p.y > 0)
})
