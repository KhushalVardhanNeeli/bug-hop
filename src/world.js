export const floor = 214

function box(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), w, h)
}

function disc(c, color, x, y, radius) {
  for (let j = -radius; j < radius; j += 2) {
    const dx = Math.round(Math.sqrt(radius ** 2 - (j+1) ** 2))
    box(c, color, x-dx, y+j, dx*2, 2)
  }
}

function sky(c, g, colors) {
  const { night, orbit } = colors
  c.drawImage(skyBand.canvas, 0, 0, 480, floor)
  c.globalAlpha = night
  if (night) for (let s = 0; s < 90; s++) {
    const x = (s * 173) % 480, y = (s*s*17) % 139
    box(c, '#fffccc', x, y, 1, 1)
    if (Math.sin(s + g.time*3) > .94) {
      box(c, 'white', x-1, y, 3, 1)
      box(c, 'white', x, y-1, 1, 3)
    }
  }
  c.globalAlpha = 1
  const y = 66 + Math.round(83 * orbit)
  disc(c, '#fffabd35', 402, y, 34)
  disc(c, '#fffabd55', 402, y, 28)
  disc(c, '#fff9ae', 402, y, 22)
  c.globalAlpha = night
  disc(c, '#f1ffff', 402, y, 22)
  c.globalAlpha = 1
}

let seed = 381
function rand(n) {
  seed = seed * 16807 % 2147483647
  return Math.floor(seed / 2147483647 * n)
}

function clouds(c) {
  for (const [x,y,r] of [[44,64,14],[176,116,12],[330,40,8],[440,98,18],[548,73,11],[100,127,15]]) {
    for (const [dy,color] of [[5,'#ffcede'],[2,'#ffe7d8'],[0,'#fffdeb']]) {
      box(c,color,x-r*3,y+dy,r*6,4)
      for (const [offset,h] of [[-2,.45],[-1,.85],[0,1.45],[1,1],[2,.6]]) {
        const height = Math.round(h*r)
        for (let j=0; j<height; j+=3) {
          const w = Math.round(r*Math.sqrt(1-(j/height)**2))
          box(c,color,x+offset*r-w,y-j+dy,w*2,3)
        }
      }
    }
  }
}

function peaks(c) {
  for (const [x,y] of [[0,122],[150,116],[250,138],[355,117],[490,122],[61,97],[425,94],[580,125]]) {
    for (let j=0; j<124; j+=2) {
      const w = 4 + Math.round(j*1.08 + rand(3))
      const seam = x + Math.round(j*.24) + rand(4)
      box(c,'#9995d9',x-w,y+j,w*2,2)
      box(c,'#746bc1',seam,y+j,x+w-seam,2)
      if (j<36) {
        const left = Math.min(w, (36-j)*2)
        box(c,'#e4faff',x-left,y+j,left+seam-x,2)
        box(c,'#bbc9fa',seam,y+j,left,2)
      }
    }
  }
}

function woods(c, base, color, height) {
  for (let x=0; x<600; x+=4) {
    const y = Math.round(base - 9*Math.cos(x*Math.PI/75) - 6*Math.cos(x*Math.PI/50))
    box(c,color,x,y,4,90)
    const h = 6+rand(height)
    for (let j=0; j<h; j+=2) {
      const w = 1 + Math.floor(j*.24) + (j%8>>2)
      box(c,color,x-w,y-h+j,w*2,3)
    }
  }
}

function trail(c) {
  box(c,'#302345',0,214,600,56)
  for (let x=0; x<600; x+=4) {
    box(c,'#543153',x,220,4,12+rand(12))
    box(c,'#854458',x,219,4,9+rand(6))
    box(c,'#287464',x,216,4,6+rand(6))
    box(c,'#65c54b',x,215,4,3+rand(5))
    box(c,'#cdf354',x,214,4,2+rand(3))
    if (rand(4)===0) box(c,'#89d855',x,211,2,4)
    if (rand(12)===0) {
      box(c,'#72bc46',x,206,2,8)
      box(c,rand(2)?'#fff395':'#ff9eb4',x-1,205,4,4)
    }
  }
  for (let i=0; i<360; i++) {
    const y = 228+rand(42)
    box(c,y<238?'#452a48':'#452c50',rand(600),y,2+rand(5),2+rand(3))
  }
}

let layers
function strip(paint) {
  const tile = document.createElement('canvas')
  tile.width = 600
  tile.height = 270
  const ctx = tile.getContext('2d')
  for (const dx of [-600,0,600]) {
    seed = 381
    ctx.setTransform(1,0,0,1,dx,0)
    paint(ctx)
  }
  return tile
}

let scenery, skyBand
function sceneryContext(width = 480) {
  const tile = document.createElement('canvas')
  tile.width = width
  tile.height = floor
  return tile.getContext('2d')
}

const rates = [.025,.075,.15,.25,.5,1]
function scroll(g,i,target) {
  const x = Math.round((g.scroll * rates[i] + (i ? 0 : g.clouds)) % 600)
  target.drawImage(layers[i],-x,0)
  if (x > 120) target.drawImage(layers[i],600-x,0)
}

let colors, score
export function world(c, g, light) {
  if (score !== g.shown) {
    colors = palette(score = g.shown)
    const band = skyBand ??= sceneryContext(1)
    const gradient = band.createLinearGradient(0, 0, 0, 176)
    colors.sky.forEach((color,j) => gradient.addColorStop(j/2, color))
    box(band, gradient, 0, 0, 1, floor)
  }
  sky(c, g, colors)
  layers ??= [clouds, peaks, c => woods(c,173,'#5374ae',19),
    c => woods(c,192,'#286783',30), c => woods(c,213,'#17405c',22), trail].map(strip)
  scenery ??= sceneryContext()
  const target = colors.strength ? scenery : c
  if (colors.strength) scenery.clearRect(0, 0, 480, floor)
  for (let i = 0; i < 5; i++) if (!light || i !== 2) scroll(g, i, target)
  if (colors.strength) {
    scenery.save()
    scenery.globalCompositeOperation = 'source-atop'
    scenery.globalAlpha = colors.strength
    box(scenery, colors.tint, 0, 0, 480, floor)
    scenery.restore()
    c.drawImage(scenery.canvas, 0, 0)
  }
  scroll(g, 5, c)
  if (g.mode !== 'title' && g.marker !== null) {
    const gap = g.marker - g.distance
    if (gap >= -110n && gap < 450n) {
      post(c, g.player.x + Math.round(Number(gap) - g.fraction))
    }
  }
  return colors.night
}

function post(c, x) {
  const y = floor - 62
  const light = c.createRadialGradient(x, y, 2, x, y, 24)
  light.addColorStop(0, '#fff5a6d9')
  light.addColorStop(1, '#ffb53a00')
  box(c, light, x - 24, y - 24, 48, 48)
  c.globalAlpha = .78
  box(c, '#482c58', x-2, y+7, 4, 55)
  box(c, '#ffcf63', x, y+8, 1, 54)
  box(c, '#482c58', x-6, y-7, 12, 14)
  box(c, '#482c58', x-3, y-10, 6, 3)
  box(c, '#ffbc4c', x-5, y-5, 10, 10)
  box(c, '#fffcdc', x-2, y-5, 4, 10)
  c.globalAlpha = 1
}

const stops = [
  [0x4996ef, 0x96e4ff, 0xfff7bb, 0xffab76, 0, 0],
  [0x8056cd, 0xff9389, 0xffda86, 0xff805a, .24, .14],
  [0x403783, 0x9966b9, 0xffab8e, 0x442474, .4, .62],
  [0x101638, 0x353b82, 0x9374ae, 0x131547, .62, 1],
  [0x38387f, 0x886aba, 0xffadc2, 0x442665, .4, .62],
  [0x665fc3, 0xffab9c, 0xfff2b9, 0xffab92, .19, .14]
]

export function palette(score) {
  const phase = Number(score % 1200n) / 200
  const i = Math.floor(phase)
  const a = stops[i], b = stops[(i + 1) % stops.length]
  const u = phase - i
  const t = u * u * (3 - 2 * u)
  const mix = (x, y) => x + (y - x) * t
  function color(x, y) {
    const channel = shift => Math.round(mix(x >> shift & 255, y >> shift & 255))
    return 'rgb(' + channel(16) + ',' + channel(8) + ',' + channel(0) + ')'
  }
  return {
    sky: [0, 1, 2].map(j => color(a[j], b[j])),
    tint: color(a[3], b[3]), strength: mix(a[4], b[4]),
    night: mix(a[5], b[5]), orbit: Math.sin(phase * Math.PI / 3) ** 2
  }
}
