import test from 'node:test'
import assert from 'node:assert/strict'
import { loadRecord, best, save, loadMute, saveMute } from '../src/storage.js'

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

test('legacy records have no guessed post, and larger scores save exact pixels', () => {
  let value = '9876543210123456789'
  globalThis.localStorage = {
    getItem: () => value,
    setItem: (_, data) => { value = data }
  }
  try {
    assert.deepEqual(loadRecord(), { best: 9876543210123456789n, bestDistance: null })
    save(9876543210123456790n, 98765432101234567890n)
    save(20n, 200n)
    assert.deepEqual(loadRecord(), { best: 9876543210123456790n, bestDistance: 98765432101234567890n })
    value = '{'
    assert.deepEqual(loadRecord(), { best: 0n, bestDistance: null })
  } finally {
    delete globalThis.localStorage
  }
})

test('a blocked write leaves the previous record intact', () => {
  globalThis.localStorage = { getItem: () => '42', setItem: () => { throw Error('quota') } }
  try {
    save(99n, 990n)
    assert.equal(best(), 42n)
  } finally {
    delete globalThis.localStorage
  }
})
