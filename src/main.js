import { overlay } from './ui.js'
import { play, silence, closeAudio } from './audio.js'
import { effects, particles } from './particles.js'
import { loadRecord, save } from './storage.js'
import { run, advance, togglePause } from './game.js'
import { drawPlayer, halo } from './player.js'
import { obstacles } from './obstacles.js'
import { input, resetInput, bindControls } from './input.js'
import { world } from './world.js'
import { createClock, isEmbed, pauseKey } from './game.js'

const embedded = isEmbed(location.search)
const framed = window.self !== window.top
document.documentElement.classList.toggle('framed', framed)
document.documentElement.classList.toggle('embed', embedded)

export const canvas = document.querySelector('canvas')
const pauseButton = document.querySelector('#pause')
if (embedded) {
  pauseButton.setAttribute('aria-keyshortcuts', 'P')
  canvas.setAttribute('aria-label', canvas.getAttribute('aria-label').replace('P or Escape', 'P'))
}
const touch = matchMedia('(any-pointer: coarse)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d')
ctx.imageSmoothingEnabled = false
export const game = run(undefined, loadRecord())
bindControls(game)
game.mode = 'title'

function draw() {
  ctx.save()
  if (!reduced.matches && game.mode === 'over' && game.elapsed < .2) {
    const force = 4 - game.elapsed * 20
    ctx.translate(Math.round(force*Math.sin(game.elapsed*155)), Math.round(force*Math.cos(game.elapsed*90)))
  }
  const night = world(ctx, game)
  halo(ctx, game.player, game.glow, night)
  particles(ctx)
  obstacles(ctx, game, night)
  drawPlayer(ctx, game.player, game.time, game.mode === 'title', reduced.matches)
  ctx.restore()
  overlay(ctx, game, reduced.matches, touch.matches)
}

const clock = createClock(step => {
  const playing = game.mode === 'playing'
  advance(game, input, step)
  if (playing !== (game.mode === 'playing')) {
    pauseButton.hidden = game.mode !== 'playing'
    document.body.classList.toggle('running', !pauseButton.hidden)
  }
  effects(game, step, reduced.matches)
  for (const event of game.events) play(event, game.multiplier)
  if (game.events.includes('save')) save(game.best, game.bestDistance)
})

// For same-origin portfolios, CSS visibility can change without an intersection event.
const hostStyle = window.frameElement && getComputedStyle(window.frameElement)
let cssHidden = false
let inView = true
function syncVisibility() {
  const visible = !document.hidden && inView && !cssHidden
  clock.setVisible(visible && game.mode !== 'paused')
  silence(!visible || game.mode === 'paused')
  if (!visible) resetInput()
}

function pause() {
  if (game.mode !== 'playing' && game.mode !== 'paused') return
  togglePause(game)
  resetInput()
  syncVisibility()
  pauseButton.setAttribute('aria-label', game.mode === 'paused' ? 'Resume' : 'Pause')
  canvas.focus({ preventScroll: true })
  draw()
}

pauseButton.onclick = pause
addEventListener('keydown', event => {
  if (pauseKey(event, embedded)) pause()
})
canvas.addEventListener('pointerdown', event => {
  if (game.mode !== 'paused') return
  event.stopImmediatePropagation()
  pause()
}, { capture: true })

addEventListener('pagehide', closeAudio)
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
