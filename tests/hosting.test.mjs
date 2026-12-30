import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const portfolio = 'https://khushalvardhanneeli.github.io/'
const canonical = portfolio + 'bug-hop/'
const html = readFileSync(new URL('index.html', root), 'utf8')

test('game entry and imports stay inside a project subdirectory', () => {
  const entries = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)]
  assert.equal(entries.length, 1)
  const visited = new Set()

  function check(path, parent) {
    assert.match(path, /^\.\.?\//)
    const file = new URL(path, parent)
    assert.ok(file.href.startsWith(root.href), path)
    if (visited.has(file.href)) return
    visited.add(file.href)
    const source = readFileSync(file, 'utf8')
    for (const [, dependency] of source.matchAll(/(?:from\s+|import\s*\(?\s*)['"]([^'"]+)['"]/g)) {
      check(dependency, file)
    }
  }
  check(entries[0][1], root)
  const hints = [...html.matchAll(/<link rel="modulepreload" href="([^"]+)"/g)]
  assert.equal(hints.length, visited.size)
  assert.deepEqual(new Set(hints.map(([, path]) => new URL(path, root).href)), visited)
  const local = html
    .replace(`<link rel="canonical" href="${canonical}">`, '')
    .replace(`<a href="${portfolio}">`, '')
  assert.doesNotMatch(local, /(?:href|src)\s*=\s*["'](?:\/|https?:)|@import|@font-face/i)
})

test('the standalone page credits the creator and shares a single game URL', () => {
  const name = 'Khushal Vardhan Neeli'
  const title = 'Bug Hop by ' + name
  const description = html.match(/<meta name="description" content="([^"]+)"/)[1]
  assert.ok(description.startsWith(title))
  assert.ok(html.includes(`<title>${title}</title>`))
  assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`))
  assert.ok(html.includes(`property="og:url" content="${canonical}"`))
  for (const prefix of ['og', 'twitter']) {
    assert.ok(html.includes(`"${prefix}:title" content="${title}"`))
    assert.ok(html.includes(`"${prefix}:description" content="${description}"`))
  }
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  assert.equal(schema['@type'], 'VideoGame')
  assert.equal(schema.name, 'Bug Hop')
  assert.equal(schema.url, canonical)
  assert.deepEqual(schema.author, { '@type': 'Person', name, url: portfolio })
  const footer = html.match(/<footer>([\s\S]*?)<\/footer>/)[1]
  assert.ok(footer.includes(`<h1>Bug Hop</h1> by <a href="${portfolio}">${name}</a>`))
  assert.match(html, /<noscript>[^<]*Bug Hop[^<]*<\/noscript>/)
})

test('the favicon and canvas are self-contained', () => {
  assert.match(html, /<canvas[^>]+aria-label="Bug Hop\./)
  for (const field of ['description', 'viewport', 'theme-color', 'og:title', 'og:description']) {
    assert.ok(html.includes('"' + field + '" content="'), field)
  }
  const [, icon] = html.match(/href="data:image\/svg\+xml,([^"]+)"/)
  assert.match(decodeURIComponent(icon), /^<svg .+<\/svg>$/)
  assert.equal(readFileSync(new URL('.nojekyll', root)).length, 0)
})
