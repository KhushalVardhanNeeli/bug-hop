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
