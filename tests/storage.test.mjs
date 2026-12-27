import test from 'node:test'
import assert from 'node:assert/strict'
import { best, save, loadMute, saveMute } from '../src/storage.js'

test('mute persists independently of the record and handles unavailable storage', () => {
  const values = new Map()
  globalThis.localStorage = {
    getItem: key => values.get(key),
    setItem: (key,value) => values.set(key,value)
  }
  try {
    assert.equal(loadMute(), false)
    save(123n)
    saveMute(true)
    assert.equal(loadMute(), true)
    assert.equal(best(), 123n)
    saveMute(false)
    assert.equal(loadMute(), false)
    assert.equal(best(), 123n)
  } finally {
    delete globalThis.localStorage
  }
  assert.doesNotThrow(() => saveMute(true))
  assert.equal(loadMute(), false)
})
