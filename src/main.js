import { play, muted } from './audio.js'
import { effects, particles } from './particles.js'
import { best, save } from './storage.js'
import { run, advance } from './game.js'
import { drawPlayer } from './player.js'
import { obstacles } from './obstacles.js'
import { input } from './input.js'
import { world } from './world.js'

export const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
ctx.imageSmoothingEnabled = false
export const game = run()
game.best = best()

function draw() {
  ctx.save()
  if (game.mode === 'over' && game.elapsed < .2) {
    const force = 4 - game.elapsed * 20
    ctx.translate(Math.round(force*Math.sin(game.elapsed*155)), Math.round(force*Math.cos(game.elapsed*90)))
  }
  world(ctx, game)
  particles(ctx)
  obstacles(ctx, game)
  drawPlayer(ctx, game.player, game.time)
  ctx.restore()
  ctx.fillStyle = game.flash ? '#fff692' : '#231e43'
  ctx.textAlign = 'right'
  ctx.font = 'bold 12px monospace'
  if (muted) ctx.fillText('MUTED', 54, 21)
  ctx.fillText('BEST ' + game.best + '    SCORE ' + game.shown, 465, 21, 450)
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
    const playing = game.mode === 'playing'
    advance(game, input, step)
    effects(game, step)
    game.events.forEach(play)
    if (playing && game.mode === 'over' && game.score > game.best) {
      game.best = game.score
      save(game.best)
    }
    pending -= step
  }
  draw()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
