import { run, advance } from './game.js'
import { drawPlayer } from './player.js'
import { obstacles } from './obstacles.js'
import { input } from './input.js'
import { world } from './world.js'

export const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
ctx.imageSmoothingEnabled = false
export const game = run()

function draw() {
  world(ctx, game)
  obstacles(ctx, game)
  drawPlayer(ctx, game.player, game.time)
  if (game.mode === 'over') {
    ctx.fillStyle = '#231e43'
    ctx.textAlign = 'center'
    ctx.font = 'bold 16px monospace'
    ctx.fillText('GAME OVER  /  SPACE TO RETRY', 240, 98)
  }
}

const step = 1 / 120
let last, pending = 0
function frame(now) {
  pending += Math.min(.1, (now - (last ?? now)) / 1000)
  last = now
  while (pending >= step) {
    advance(game, input, step)
    pending -= step
  }
  draw()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
