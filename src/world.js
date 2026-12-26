export const floor = 214

export function world(c) {
  c.fillStyle = '#68cdf9'
  c.fillRect(0, 0, 480, floor)
  c.fillStyle = '#447651'
  c.fillRect(0, floor, 480, 270 - floor)
}
