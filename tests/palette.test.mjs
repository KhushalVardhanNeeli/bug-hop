import test from 'node:test'
import assert from 'node:assert/strict'
import { palette } from '../src/palette.js'

test('the sky and hills ease through dusk, twilight, night and dawn, then loop', () => {
  const phases = [0n,200n,400n,600n,800n,1000n,1200n].map(palette)
  assert.deepEqual(phases.map(p => p.night), [0,.14,.62,1,.62,.14,0])
  assert.equal(new Set(phases.map(p => p.sky[2])).size, 6)
  assert.equal(new Set(phases.map(p => p.tint)).size, 6)
  assert.deepEqual(phases[0], phases[6])
  assert.deepEqual(palette(12000000000000000600n), phases[3])
  let prev = phases[0]
  for (let n=1n; n<=1200n; n++) {
    const next = palette(n)
    assert.ok(Math.abs(next.night-prev.night) < .005)
    const channels = p => [...p.sky,p.tint].join().match(/\d+/g).map(Number)
    const before = channels(prev)
    channels(next).forEach((v,i) => assert.ok(Math.abs(v - before[i]) <= 2))
    prev = next
  }
})
