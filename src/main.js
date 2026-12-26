import { runner, move, drawPlayer } from './player.js'
import { input } from './input.js'
import { world } from './world.js'

export const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
ctx.imageSmoothingEnabled = false
export const game = { time: 0, player: runner() }

function update(dt) {
  game.time += dt
  move(game.player, input, dt)
}

function draw() {
  world(ctx, game)
  drawPlayer(ctx, game.player, game.time)
}

const step = 1 / 120
let last, pending = 0
function frame(now) {
  pending += Math.min(.1, (now - (last ?? now)) / 1000)
  last = now
  while (pending >= step) {
    update(step)
    pending -= step
  }
  draw()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
