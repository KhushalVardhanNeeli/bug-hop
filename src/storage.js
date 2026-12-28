const key = 'sky-hop.best'

export function loadRecord() {
  try {
    const value = localStorage.getItem(key)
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

const soundKey = 'lantern-leap.muted'

export function loadMute() {
  try { return localStorage.getItem(soundKey) === '1' }
  catch { return false }
}

export function saveMute(muted) {
  try { localStorage.setItem(soundKey, muted ? '1' : '0') }
  catch { /* Keep the current preference for this page. */ }
}
