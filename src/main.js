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
const unbind = bindControls(game)
game.mode = 'title'

function draw() {
  ctx.save()
  if (!reduced.matches && game.mode === 'over' && game.elapsed < .2) {
    const force = 4 - game.elapsed * 20
    ctx.translate(Math.round(force*Math.sin(game.elapsed*155)), Math.round(force*Math.cos(game.elapsed*90)))
  }
  const night = world(ctx, game, light)
  halo(ctx, game.player, game.glow, night)
  particles(ctx, light)
  obstacles(ctx, game, night)
  drawPlayer(ctx, game.player, game.time, game.mode === 'title', reduced.matches)
  ctx.restore()
  overlay(ctx, game, reduced.matches, touch.matches)
}

const clock = createClock(step => {
  const playing = game.mode === 'playing'
  if (input.cancelLaunch) {
    game.player.y = game.player.vy = game.player.squash = 0
    input.cancelLaunch = false
  }
  advance(game, input, step)
  if (playing !== (game.mode === 'playing')) {
    pauseButton.hidden = game.mode !== 'playing'
    document.body.classList.toggle('running', !pauseButton.hidden)
  }
  effects(game, step, reduced.matches)
  for (const event of game.events) play(event, game.multiplier)
  if (game.events.includes('save')) save(game.best, game.bestDistance)
})

let resize, pending, host, intersection, changes
let inView = true, away = false, light = false
let start, frames = 0
function syncVisibility() {
  const visible = !away && !document.hidden && inView && host?.visibility !== 'hidden'
  const active = visible && game.mode !== 'paused'
  clock.setVisible(active)
  silence(!active)
  if (!visible) resetInput()
  if (active && pending == null) pending = requestAnimationFrame(frame)
  if (!active) {
    cancelAnimationFrame(pending)
    pending = start = undefined
    frames = 0
  }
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
const listeners = new AbortController()
const { signal } = listeners
addEventListener('keydown', event => {
  if (pauseKey(event, embedded)) pause()
}, { signal })
canvas.addEventListener('pointerdown', event => {
  if (game.mode !== 'paused') return
  event.stopImmediatePropagation()
  pause()
}, { capture: true, signal })

document.addEventListener('visibilitychange', syncVisibility, { signal })
function fit(width) {
  const pixels = Math.floor(width / 480) * 480
  canvas.parentElement.style.setProperty('--fit', !embedded && pixels >= width*.96 ? pixels+'px' : '100%')
}
function observe() {
  if (away) return
  const main = document.querySelector('main')
  fit(main.getBoundingClientRect().width)
  if (window.ResizeObserver) {
    resize = new ResizeObserver(entries => fit(entries[0].contentRect.width))
    resize.observe(main)
  } else addEventListener('resize', () => fit(main.getBoundingClientRect().width), { signal })
  if (!framed) return
  if (window.frameElement) {
    host = getComputedStyle(frameElement)
    changes = new MutationObserver(syncVisibility)
    for (let e = frameElement; e; e = e.parentElement) changes.observe(e, { attributes: true })
  }
  if (window.IntersectionObserver) {
    intersection = new IntersectionObserver(entries => {
      inView = entries[entries.length-1].isIntersecting
      syncVisibility()
    })
    intersection.observe(canvas)
  }
  syncVisibility()
}
addEventListener('load', () => requestAnimationFrame(observe), { signal })
addEventListener('pagehide', e => {
  away = true
  syncVisibility()
  closeAudio()
  if (e.persisted) return
  resize?.disconnect()
  intersection?.disconnect()
  changes?.disconnect()
  listeners.abort()
  pauseButton.onclick = null
  unbind()
}, { signal })
addEventListener('pageshow', () => {
  away = false
  syncVisibility()
}, { signal })

function frame(now) {
  start ??= now
  frames++
  if (now - start >= 2000) {
    light = frames < 90
    start = now
    frames = 0
  }
  if (clock.tick(now)) draw()
  pending = requestAnimationFrame(frame)
}
syncVisibility()
