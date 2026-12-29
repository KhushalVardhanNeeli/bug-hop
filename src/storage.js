const key = 'bug-hop.best'
const soundKey = 'bug-hop.muted'
const migrations = new WeakMap()

// Both Pages paths share an origin. Keep the original entries for rollback.
function readWithMigration(current, legacy) {
  const value = localStorage.getItem(current)
  if (value != null) return value
  let seen = migrations.get(localStorage)
  if (!seen) migrations.set(localStorage, seen = new Map())
  if (seen.has(legacy)) return seen.get(legacy)
  const previous = localStorage.getItem(legacy)
  seen.set(legacy, null)
  if (previous != null) {
    try { localStorage.setItem(current, previous) }
    catch { seen.set(legacy, previous) }
  }
  return previous
}

export function loadRecord() {
  try {
    const value = readWithMigration(key, 'sky-hop.best')
    // Older saves contain just the decimal score, including any bonuses.
    const record = /^\d+$/.test(value) ? { score: value } : JSON.parse(value)
    if (record && /^\d+$/.test(record.score)) {
      const best = BigInt(record.score)
      const pixels = /^\d+$/.test(record.distance) ? BigInt(record.distance) : 0n
      return { best, bestDistance: best && pixels > 0n ? pixels : null }
    }
  } catch { /* Missing storage and malformed records start a fresh session. */ }
  return { best: 0n, bestDistance: null }
}

export function best() {
  return loadRecord().best
}

export function save(score, distance) {
  try {
    if (score > best()) {
      localStorage.setItem(key, JSON.stringify({ score: String(score), distance: distance?.toString() }))
    }
  } catch { /* Keep the record in memory if persistence is blocked. */ }
}

export function loadMute() {
  try { return readWithMigration(soundKey, 'lantern-leap.muted') === '1' }
  catch { return false }
}

export function saveMute(muted) {
  try { localStorage.setItem(soundKey, muted ? '1' : '0') }
  catch { /* Keep the current preference for this page. */ }
}
