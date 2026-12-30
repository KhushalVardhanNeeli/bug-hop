import { overlay } from './ui.js'
import { play, silence, closeAudio, unlock, toggle, muted, effects, particles } from './feedback.js'
import { loadRecord, save } from './storage.js'
import { run, advance, togglePause, createClock, isEmbed, pauseKey } from './game.js'
import { drawPlayer, halo, obstacles, jumpWindow, landingSoon } from './actors.js'
import { world } from './world.js'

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
game.mode = 'title'

const listeners = new AbortController()
const { signal } = listeners

export const input = { held: false, duck: false, swipe: 0, buffer: 0, cancelLaunch: false }
const sound = document.querySelector('#sound')
function updateSoundLabel() {
  sound.textContent = muted ? 'Sound off' : 'Sound on'
}
updateSoundLabel()
sound.addEventListener('click', () => {
  toggle()
  updateSoundLabel()
}, { signal })

const jump = new Set()
const duck = new Set()
function change(keys, id, down) {
  if (down) {
    keys.add(id)
    if (keys === jump) {
      canvas.focus({ preventScroll: true })
      unlock()
      input.buffer = jumpWindow
    }
  } else keys.delete(id)
  input.held = jump.size > 0
  input.duck = duck.size > 0
}

function key(event) {
  const down = event.type === 'keydown'
  if (event.key === 'Enter' || event.code === 'Space') {
    if (event.target.closest?.('button, a')) return
    if (event.key === 'Enter') {
      if (game.mode === 'over' && down && !event.repeat) {
        event.preventDefault()
        canvas.focus({ preventScroll: true })
        unlock()
        input.buffer = jumpWindow
      }
      return
    }
  }
  if (event.code === 'KeyM' && down && !event.repeat) return sound.click()
  if (event.target === canvas && ['ArrowLeft','ArrowRight'].includes(event.code)) {
    event.preventDefault()
    return
  }
  if (!['Space','ArrowUp','ArrowDown'].includes(event.code)) return
  event.preventDefault()
  if (!event.repeat) change(event.code === 'ArrowDown' ? duck : jump, event.code, down)
}
addEventListener('keydown', key, { signal })
addEventListener('keyup', key, { signal })
let gesture
function resetInput() {
  gesture = undefined
  jump.clear()
  duck.clear()
  Object.assign(input, { held: false, duck: false, swipe: 0, buffer: 0, cancelLaunch: false })
}
addEventListener('blur', resetInput, { signal })

canvas.addEventListener('pointermove', e => {
  if (gesture?.id !== e.pointerId || e.clientY - gesture.y < 16 || e.timeStamp - gesture.time > 110) return
  if (gesture.grounded) input.cancelLaunch = true
  gesture = undefined
  input.buffer = 0
  input.swipe = .55
  change(jump, e.pointerId, false)
  change(duck, e.pointerId, true)
}, { signal })

function bind(target, keys) {
  target.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return
    target.setPointerCapture(e.pointerId)
    if (keys === jump && e.pointerType === 'touch' && document.body.classList.contains('running')) {
      const p = game.player
      if (!landingSoon(p)) gesture = { id: e.pointerId, y: e.clientY, time: e.timeStamp, grounded: !p.y && !p.vy }
    }
    change(keys, e.pointerId, true)
  }, { signal })
  target.addEventListener('lostpointercapture', e => {
    if (gesture?.id === e.pointerId) gesture = undefined
    change(jump, e.pointerId, false)
    change(duck, e.pointerId, false)
  }, { signal })
  target.addEventListener('contextmenu', e => e.preventDefault(), { signal })
}

bind(canvas, jump)
bind(document.querySelector('#duck'), duck)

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

const result = document.querySelector('output')
function finishRun() {
  game.newBest = game.events.includes('save')
  if (game.newBest) save(game.best, game.bestDistance)
  const record = game.newBest ? 'New best' : 'Best'
  result.textContent = `Game over. Score ${game.score}. ${record} ${game.best}. Fireflies ${game.fireflies}. Close passes ${game.nearMisses}.`
  if (!muted && !reduced.matches) {
    try { navigator.vibrate?.(25) } catch { /* Device policy may block vibration. */ }
  }
}

const clock = createClock(step => {
  const playing = game.mode === 'playing'
  if (input.cancelLaunch) {
    game.player.y = game.player.vy = game.player.squash = 0
    input.cancelLaunch = false
  }
  advance(game, input, step)
  if (playing !== (game.mode === 'playing')) {
    if (playing) finishRun()
    else result.textContent = ''
    pauseButton.hidden = game.mode !== 'playing'
    document.body.classList.toggle('running', !pauseButton.hidden)
  }
  effects(game, step, reduced.matches)
  for (const event of game.events) play(event, game.multiplier)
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

pauseButton.addEventListener('click', pause, { signal })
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
