export function isEmbed(search) {
  return new URLSearchParams(search).get('embed') === '1'
}

export function pauseKey(event, embedded) {
  return !event.repeat && (event.code === 'KeyP' || (!embedded && event.key === 'Escape'))
}

// Start a fresh timing interval whenever the page or the frame becomes visible.
export function createClock(update) {
  const step = 1 / 120
  let last
  let pending = 0
  let visible = true

  return {
    setVisible(value) {
      visible = value
      if (!visible) last = undefined
    },
    tick(now) {
      if (!visible) return false
      const elapsed = (now - (last ?? now)) / 1000
      last = now
      // Some browsers suspend iframe callbacks before reporting visibility.
      if (elapsed < .25) pending += Math.min(.1, elapsed)
      while (pending >= step) {
        update(step)
        pending -= step
      }
      return true
    }
  }
}
