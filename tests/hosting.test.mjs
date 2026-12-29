import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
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
  assert.doesNotMatch(html, /(?:href|src)\s*=\s*["'](?:\/|https?:)|@import|@font-face/i)
})

test('page metadata and favicon are self-contained', () => {
  assert.match(html, /<title>Bug Hop<\/title>/)
  assert.ok(html.includes('property="og:title" content="Bug Hop"'))
  assert.match(html, /<canvas[^>]+aria-label="Bug Hop\./)
  for (const field of ['description', 'viewport', 'theme-color', 'og:title', 'og:description']) {
    assert.ok(html.includes('"' + field + '" content="'), field)
  }
  const [, icon] = html.match(/href="data:image\/svg\+xml,([^"]+)"/)
  assert.match(decodeURIComponent(icon), /^<svg .+<\/svg>$/)
  assert.equal(readFileSync(new URL('.nojekyll', root)).length, 0)
})
