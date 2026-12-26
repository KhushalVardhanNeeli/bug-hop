export const floor = 214
const cycle = [
  ['#4996ef','#96e4ff','#fff7bb'],
  ['#8056cd','#ff9389','#ffda86'],
  ['#151947','#47438e','#ce80b2'],
  ['#665fc3','#ffab9c','#fff2b9']
]

function mix(a, b, t) {
  const numbers = hex => hex.match(/../g).map(n => parseInt(n, 16))
  const end = numbers(b.slice(1))
  return 'rgb(' + numbers(a.slice(1)).map((v,i) => Math.round(v + (end[i]-v)*t)).join(',') + ')'
}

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

function sky(c, g) {
  const phase = Number(g.score % 1200n) / 300
  const i = Math.floor(phase)
  const night = Math.max(0, 1 - Math.abs(phase-2))
  const gradient = c.createLinearGradient(0, 0, 0, 176)
  cycle[i].forEach((color,j) => gradient.addColorStop(j/2, mix(color, cycle[(i+1)%4][j], phase-i)))
  box(c, gradient, 0, 0, 480, floor)
  c.globalAlpha = night
  for (let s = 0; s < 90; s++) {
    const x = (s * 173) % 480, y = (s*s*17) % 139
    box(c, '#fffccc', x, y, 1, 1)
    if (Math.sin(s + g.time*3) > .94) {
      box(c, 'white', x-1, y, 3, 1)
      box(c, 'white', x, y-1, 1, 3)
    }
  }
  c.globalAlpha = 1
  const y = 66 + Math.round(83 * Math.sin(phase * Math.PI / 2) ** 2)
  disc(c, '#fffabd35', 402, y, 34)
  disc(c, '#fffabd55', 402, y, 28)
  disc(c, night > .5 ? '#f1ffff' : '#fff9ae', 402, y, 22)
  return night
}

// Cache seamless scenery strips once. Each scroll ratio divides the course wrap.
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

export function world(c, g) {
  const night = sky(c,g)
  layers ??= [clouds, peaks, c => woods(c,173,'#5374ae',19),
    c => woods(c,192,'#286783',30), c => woods(c,213,'#17405c',22), trail].map(strip)
  layers.forEach((tile,i) => {
    const x = Math.round((g.scroll * [.025,.075,.15,.25,.5,1][i] + (i ? 0 : g.clouds)) % 600)
    c.drawImage(tile,-x,0)
    c.drawImage(tile,600-x,0)
  })
  box(c,'rgba(24,13,75,' + night*.54 + ')',0,0,480,270)
}
