export const ink = '#231e43'
export const coat = { X: ink, W: '#fffbdc', S: '#ffb572', P: '#ff6562', R: '#e53552' }
export const creature = [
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
