// Zenith, middle sky, horizon, scenery tint, tint strength, darkness.
const stops = [
  [0x4996ef, 0x96e4ff, 0xfff7bb, 0xffab76, 0, 0],
  [0x8056cd, 0xff9389, 0xffda86, 0xff805a, .24, .14],
  [0x403783, 0x9966b9, 0xffab8e, 0x442474, .4, .62],
  [0x101638, 0x353b82, 0x9374ae, 0x131547, .62, 1],
  [0x38387f, 0x886aba, 0xffadc2, 0x442665, .4, .62],
  [0x665fc3, 0xffab9c, 0xfff2b9, 0xffab92, .19, .14]
]

export function palette(score) {
  const phase = Number(score % 1200n) / 200
  const i = Math.floor(phase)
  const a = stops[i], b = stops[(i + 1) % stops.length]
  const u = phase - i
  const t = u * u * (3 - 2 * u)
  const mix = (x, y) => x + (y - x) * t
  function color(x, y) {
    const channel = shift => Math.round(mix(x >> shift & 255, y >> shift & 255))
    return 'rgb(' + channel(16) + ',' + channel(8) + ',' + channel(0) + ')'
  }
  return {
    sky: [0, 1, 2].map(j => color(a[j], b[j])),
    tint: color(a[3], b[3]), strength: mix(a[4], b[4]),
    night: mix(a[5], b[5]), orbit: Math.sin(phase * Math.PI / 3) ** 2
  }
}
