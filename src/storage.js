const key = 'sky-hop.best'
export function best() {
  try {
    const n = BigInt(localStorage.getItem(key) || 0)
    return n > 0n ? n : 0n
  } catch { return 0n }
}

export function save(score) {
  try {
    if (score > best()) localStorage.setItem(key, String(score))
  } catch { /* Private browsing may only allow session records. */ }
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
