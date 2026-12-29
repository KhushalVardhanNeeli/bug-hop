export const ink = '#231e43'

const handles = [
  ['....XX', '...XLL', '...XLX'],
  ['...XXX', '..XLLL', '...X.X'],
  ['......', '..XXXX', '..XLLX'],
  ['....XX', '...XLW', '....XL']
]

const glazes = [
  ['#24d5c6', '#087c94', '#a2fff0'],
  ['#b390ff', '#7145c5', '#ffe0ff'],
  ['#ff954d', '#b64b32', '#ffe4b9'],
  ['#679dff', '#4352bb', '#c5faff'],
  ['#75e38d', '#168780', '#cdfff2']
]

export const skinCount = handles.length * glazes.length * 2

function mirror(half) {
  return half + [...half].reverse().join('')
}

export function lantern(id) {
  const [G, S, L] = glazes[Math.floor(id / handles.length) % glazes.length]
  const palette = { X: ink, W: '#fffefd', G, S, L }
  const rows = [
    ...handles[id % handles.length],
    '..XXXX',
    '.XGGWW',
    '.XGLGG',
    'XGXXXX',
    'XSXWLX',
    'XSXLLX',
    '.XGXXX',
    '.XSGGL',
    id < skinCount / 2 ? 'XGLLGS' : 'XSGSLL',
    '.XXXXX'
  ].map(mirror)
  const blink = rows.slice()
  blink[7] = mirror('XSXXXX')
  return { id, rows, blink, palette }
}

export function look(previous) {
  const id = previous == null ? Math.floor(Math.random() * skinCount)
    : (previous + 1 + Math.floor(Math.random() * (skinCount - 1))) % skinCount
  return lantern(id)
}

export function sprite(c, rows, palette, x, y) {
  if (!rows.image) {
    const tile = document.createElement('canvas')
    tile.width = rows[0].length * 2
    tile.height = rows.length * 2
    paint(tile.getContext('2d'), rows, palette)
    rows.image = tile
  }
  c.drawImage(rows.image, x, y)
}

function paint(c, rows, palette) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = palette[row[i]]
      if (!color) continue
      c.fillStyle = color
      c.fillRect(i*2, j*2, 2, 2)
    }
  })
}

export const lava = { X: ink, R: '#e13851', O: '#ff803c', Y: '#fff697' }
const base = ['XORRRRRRRX','XRXYYYXYYX','XRRXXRRXRX','XRRRRRRRRX','XXXXXXXXXX']
export const hazards = [
  ['..XX..XX..','.XOOXXOOX.','XYYYYOOOOX', ...base],
  ['.XX....XX.','.XYX..XYX.','.XOXXXXOX.','XYYYYOOOOX','XYOOOOORRX','XOOORRRRRX','XORRRRRRRX','XORRRRRRRX', ...base],
  ['..XXXXXX..','.XOOOOOOX.','XORRRRRRRX','XXYYYXYYYX','XRXYYRXYYX','.XRRRRRRX.','..XXXXXX..']
]

const wings = ['.WW...WW.', '..WW.WW..', '...XXX...', '..XGLGX..', '...XGX...', '....X....']
const glow = { W: '#eaffff', X: ink, G: '#caff52', L: '#ffffd1' }

export function firefly(c, x, y, time, night = 0) {
  y += Math.round(2 * Math.sin(time * 5))
  c.globalAlpha = .22 + night * .17
  c.fillStyle = '#caff52'
  c.fillRect(x-12, y-8, 24, 16)
  c.fillRect(x-8, y-12, 16, 24)
  c.globalAlpha = night * .9
  c.fillStyle = '#ffffd1'
  for (const dx of [-13, 13]) {
    const dy = Math.round(Math.sin(time * 5 + dx) * 3) - 3
    c.fillRect(x + dx - 2, y + dy, 5, 1)
    c.fillRect(x + dx, y + dy - 2, 1, 5)
  }
  c.globalAlpha = 1
  sprite(c, wings, glow, x-9, y-7)
}
