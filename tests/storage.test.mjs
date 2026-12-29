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

test('migrate an exact record and mute once, then prefer the current keys', () => {
  const record = '{"score":"9876543210123456789","distance":"98765432101234567890"}'
  const values = new Map([['sky-hop.best', record], ['lantern-leap.muted', '1']])
  const reads = []
  globalThis.localStorage = {
    getItem(key) { reads.push(key); return values.get(key) ?? null },
    setItem(key, value) { values.set(key, value) }
  }
  try {
    assert.deepEqual(loadRecord(), { best: 9876543210123456789n, bestDistance: 98765432101234567890n })
    assert.equal(loadMute(), true)
    assert.equal(values.get('bug-hop.best'), record)
    assert.equal(values.get('bug-hop.muted'), '1')
    reads.length = 0
    saveMute(false)
    save(9876543210123456790n, 100n)
    assert.equal(loadMute(), false)
    assert.equal(best(), 9876543210123456790n)
    assert.ok(reads.every(key => key.startsWith('bug-hop.')))
    assert.equal(values.get('sky-hop.best'), record)
  } finally {
    delete globalThis.localStorage
  }
})

test('a read-only browser keeps the original score and mute without repeated fallback reads', () => {
  let reads = 0
  globalThis.localStorage = {
    getItem(key) {
      if (key.startsWith('bug-hop.')) return null
      reads++
      return key.endsWith('.best') ? '426' : '1'
    },
    setItem() { throw Error('quota') }
  }
  try {
    for (let i = 0; i < 2; i++) {
      assert.deepEqual(loadRecord(), { best: 426n, bestDistance: null })
      assert.equal(loadMute(), true)
    }
    assert.equal(reads, 2)
  } finally {
    delete globalThis.localStorage
  }
})
