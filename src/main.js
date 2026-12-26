import { overlay } from './ui.js'
import { play } from './audio.js'
import { effects, particles } from './particles.js'
import { best, save } from './storage.js'
import { run, advance } from './game.js'
import { drawPlayer } from './player.js'
import { obstacles } from './obstacles.js'
import { input, resetInput } from './input.js'
import { world } from './world.js'
import { createClock, isEmbed } from './session.js'

const framed = window.self !== window.top
document.documentElement.classList.toggle('framed', framed)
document.documentElement.classList.toggle('embed', isEmbed(location.search))

export const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
ctx.imageSmoothingEnabled = false
export const game = run()
game.best = best()
game.mode = 'title'

function draw() {
  ctx.save()
  if (game.mode === 'over' && game.elapsed < .2) {
    const force = 4 - game.elapsed * 20
    ctx.translate(Math.round(force*Math.sin(game.elapsed*155)), Math.round(force*Math.cos(game.elapsed*90)))
  }
  world(ctx, game)
  particles(ctx)
  obstacles(ctx, game)
  drawPlayer(ctx, game.player, game.time, game.mode === 'title')
  ctx.restore()
  overlay(ctx, game)
}

const clock = createClock(step => {
  const playing = game.mode === 'playing'
  advance(game, input, step)
  effects(game, step)
  game.events.forEach(play)
  if (playing && game.mode === 'over' && game.score > game.best) {
    game.best = game.score
    save(game.best)
  }
})

// For same-origin portfolios, CSS visibility can change without an intersection event.
const hostStyle = window.frameElement && getComputedStyle(window.frameElement)
let cssHidden = false
let inView = true
function syncVisibility() {
  const visible = !document.hidden && inView && !cssHidden
  clock.setVisible(visible)
  if (!visible) resetInput()
}

document.addEventListener('visibilitychange', syncVisibility)
if (framed) {
  // A frame can leave the viewport while its parent tab stays visible.
  const observer = new IntersectionObserver(entries => {
    const entry = entries.at(-1)
    inView = entry.intersectionRatio >= .0001
    syncVisibility()
  }, { threshold: .0001 })
  observer.observe(canvas)
}
syncVisibility()

function frame(now) {
  const hidden = hostStyle?.visibility === 'hidden'
  if (hidden !== cssHidden) {
    cssHidden = hidden
    syncVisibility()
  }
  if (clock.tick(now)) draw()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
