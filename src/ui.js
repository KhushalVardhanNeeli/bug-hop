import { ink } from './art.js'

const glyphs = {
  ',':[0,0,0,0,0,4,8],
  '+':[0,4,4,31,4,4,0],
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30],
  C:[15,16,16,16,16,16,15], D:[30,17,17,17,17,17,30],
  E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[15,16,16,23,17,17,15], H:[17,17,17,31,17,17,17],
  I:[31,4,4,4,4,4,31], J:[7,2,2,2,2,18,12],
  K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17],
  O:[14,17,17,17,17,17,14], P:[30,17,17,30,16,16,16],
  Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14], V:[17,17,17,17,17,10,4],
  W:[17,17,17,21,21,27,17], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
  0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14],
  2:[14,17,1,2,4,8,31], 3:[30,1,1,14,1,1,30],
  4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30],
  6:[14,16,16,30,17,17,14], 7:[31,1,2,4,8,8,8],
  8:[14,17,17,14,17,17,14], 9:[14,17,17,15,1,1,14]
}

function label(c, text, center, y, s, color, pad = 0) {
  let x = Math.round(center - (text.length*6-1)*s/2)
  c.fillStyle = color
  for (const letter of text) {
    const rows = glyphs[letter]
    if (rows) for (let j=0; j<7; j++) {
      const bits = rows[j]
      for (let i=0; i<5; i++) {
        if (bits & (16 >> i)) c.fillRect(x+i*s-pad, y+j*s-pad, s+pad*2, s+pad*2)
      }
    }
    x += 6*s
  }
}

function logo(c, text, y, size) {
  label(c,text,240,y+5,size,ink,4)
  label(c,text,240,y,size,ink,4)
  label(c,text,240,y+3,size,'#b44650',1)
  const fill = c.createLinearGradient(0,y,0,y+size*7)
  fill.addColorStop(0,'#fffefa')
  fill.addColorStop(.47,'#fff6b8')
  fill.addColorStop(.48,'#ffda58')
  fill.addColorStop(1,'#ff9638')
  label(c,text,240,y,size,fill,1)
}

function panel(c, x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(x+3,y,w-6,h)
  c.fillRect(x,y+3,w,h-6)
}

function prompt(c, text, y, time, touch) {
  if (touch) {
    panel(c,148,y,184,28,ink)
    label(c,text,240,y+7,2,'#fffce2')
    return
  }
  panel(c,177,y+2,126,23,'#513572')
  panel(c,177,y,126,23,ink)
  label(c,text,247,y+8,1,'#fffce2')
  c.fillStyle = '#ffe055'
  for (let i=0; i<5; i++) c.fillRect(188+i+Math.round(Math.sin(time*5)),y+7+i,1,9-i*2)
}

function digits(n) {
  const value = String(n)
  return value.length > 14 ? value[0] + 'E' + (value.length - 1) : value.padStart(5,'0')
}

function stat(c, name, x, value, y, color, scale) {
  const size = value.length > 9 ? 1 : 2
  label(c,name,x,y,scale,'#d4dfff')
  label(c,value,x,y+5+7*scale,size,color)
}

export const touchHint = 'Tap to jump, swipe down to duck'

export function overlay(c, g, reduced = false, touch = false) {
  if (g.mode === 'title') {
    logo(c,'BUG HOP',52,5)
    for (const [x,y] of [[41,56],[65,35],[409,102],[430,96],[336,29]]) {
      const r = reduced ? 3 : 3 + Math.round(Math.sin(g.time*4+x)*2)
      c.fillStyle = '#fffad4'
      c.fillRect(x-r,y-1,r*2,2)
      c.fillRect(x-1,y-r,2,r*2)
    }
    prompt(c,touch ? 'TAP TO START' : 'PRESS TO START',119,reduced ? 0 : g.time,touch)
    if (touch) {
      panel(c,50,154,380,28,ink)
      label(c,touchHint.toUpperCase(),240,161,2,'#fffce2')
    }
    if (g.best) label(c,'BEST '+digits(g.best),240,243,1,'#ffe585')
  } else if (g.mode === 'over') {
    const scale = touch ? 2 : 1
    const [left, top, width, height] = touch ? [70,71,340,92] : [107,82,266,76]
    const a = 240 - Math.round(width / 4), b = 480 - a
    const row = top + 8, counts = row + 28 + scale * 7
    logo(c,'GAME OVER',touch ? 21 : 29,5)
    panel(c,left,top,width,height,ink)
    stat(c,'SCORE',a,digits(g.score),row,'white',scale)
    stat(c,g.newBest ? 'NEW BEST' : 'BEST',b,digits(g.best),row,'#ffe55d',scale)
    stat(c,'FIREFLIES',a,String(g.fireflies),counts,'#caff52',scale)
    stat(c,'NEAR MISSES',b,String(g.nearMisses),counts,'#ffbc79',scale)
    prompt(c,touch ? 'TAP TO RETRY' : 'SPACE TO RETRY',168,reduced ? 0 : g.elapsed,touch)
  } else {
    panel(c,226,8,28,27,ink)
    c.fillStyle = '#fffce2'
    if (g.mode === 'paused') {
      for (let i=0; i<6; i++) c.fillRect(235+i*2,15+i,2,13-i*2)
      panel(c,166,92,148,46,ink)
      label(c,'PAUSED',240,101,2,'#ffe055')
      label(c,'TAP TO RESUME',240,123,1,'#fffce2')
    } else {
      c.fillRect(234,15,4,13)
      c.fillRect(242,15,4,13)
    }
    const best = 'BEST '+digits(g.best)
    const large = touch && best.length <= 11
    panel(c,8,8,large ? 144 : 124,large ? 27 : 19,ink)
    label(c,best,large ? 80 : 70,large ? 15 : 14,large ? 2 : 1,'#ffe55d')
    panel(c,348,8,124,27,ink)
    const number = digits(g.shown)
    label(c,number,410,15,number.length>9 ? 1 : 2,g.flash && !reduced ? '#ffcf46' : 'white')
    if (g.multiplier > 1) {
      const color = g.multiplier === 3 ? '#ffac52' : '#ffe585'
      if (touch) panel(c,307,10,36,23,ink)
      else panel(c,315,13,28,17,ink)
      label(c,'X' + g.multiplier,touch ? 325 : 329,touch ? 15 : 18,touch ? 2 : 1,color)
    }
    if (g.popup) {
      const y = Math.round(159 - g.popup.height + (reduced ? 0 : 34 * (g.popup.life - .55)))
      const text = '+' + g.popup.points
      label(c, text, g.player.x, y, 2, ink, 1)
      label(c, text, g.player.x, y, 2, '#caff52')
    }
    if (g.flash && !reduced) {
      label(c,'NICE',410,41,touch ? 2 : 1,ink,1)
      label(c,'NICE',410,41,touch ? 2 : 1,'#fffce2')
    }
  }
}
