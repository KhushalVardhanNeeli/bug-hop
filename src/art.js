export const ink = '#231e43'
const coat = { X: ink, W: '#fffbdc', S: '#ffb572', P: '#ff6562', R: '#e53552' }
const creature = [
  '..XX....XX..',
  '.XWWX..XWWX.',
  '.XPWXXXXWPX.',
  '.XWWWWWWWWX.',
  'XWWWWWWWWWWX',
  'XWWXWWWWXWWX',
  'XWWXWWWWXWWX',
  'XWPPWXXWPPWX',
  '.XSWWWWWWSX.',
  '..XRRPPPRX..',
  '..XSWWWWSX..',
  '..XSSWWSSX..',
  '...XXXXXX...'
]

const ears = [
  ['..XX..','.XWWX.','.XPWXX'],
  ['.XX...','.XWX..','.XSWXX'],
  ['...XX.','..XWWX','..XPWX'],
  ['......','..XXXX','.XWWWW']
]
const coats = [
  coat,
  { ...coat, W:'#91ffe3', S:'#2dc5cb', R:'#f45345' },
  { ...coat, W:'#ffe979', S:'#fa963e', R:'#4560dc' },
  { ...coat, W:'#ffbbec', S:'#bc7bff', R:'#784ad1' },
  { ...coat, W:'#bbdfff', S:'#6caaff', R:'#ed3856' }
]

export function look(previous) {
  const total = ears.length * coats.length * 2
  const id = previous == null ? Math.floor(Math.random()*total)
    : (previous + 1 + Math.floor(Math.random()*(total-1))) % total
  const half = creature.map(row => row.slice(0,6))
  half.splice(0,3, ...ears[id % ears.length])
  if (id >= total/2) half[3] = '.XWWSW'
  const rows = half.map(row => row + [...row].reverse().join(''))
  const blink = rows.slice()
  blink[5] = 'XWWWWWWWWWWX'
  return { id, rows, blink, palette: coats[Math.floor(id/ears.length) % coats.length] }
}

export function sprite(c, rows, palette, x, y, size = 2) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = palette[row[i]]
      if (!color) continue
      c.fillStyle = color
      c.fillRect(x + i * size, y + j * size, size, size)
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
