import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contrastRatio, grades, hexToRgb, suggestFix } from './contrast.js'
import { readingStats, simplify, countSyllables } from './readability.js'

test('black on white is 21 to 1', () => {
  const r = contrastRatio('#000000', '#ffffff')
  assert.ok(Math.abs(r - 21) < 0.01)
})

test('same colour is 1 to 1', () => {
  assert.equal(contrastRatio('#336699', '#336699'), 1)
})

test('short hex parses', () => {
  assert.deepEqual(hexToRgb('#f00'), { r: 255, g: 0, b: 0 })
  assert.equal(hexToRgb('not-a-colour'), null)
})

test('grades follow WCAG thresholds', () => {
  const g = grades(4.6)
  assert.equal(g[0].pass, true)
  assert.equal(g[2].pass, false)
})

test('suggestFix returns a passing colour', () => {
  const fixed = suggestFix('#aaaaaa', '#ffffff', 4.5)
  assert.ok(fixed)
  assert.ok(contrastRatio(fixed, '#ffffff') >= 4.5)
})

test('syllable counter basics', () => {
  assert.equal(countSyllables('cat'), 1)
  assert.equal(countSyllables('banana'), 3)
  assert.equal(countSyllables('accessibility'), 6)
})

test('reading stats on simple text scores easy', () => {
  const s = readingStats('The cat sat on the mat. It was warm. The sun was out.')
  assert.ok(s)
  assert.ok(s.flesch > 70)
  assert.equal(s.sentences, 3)
})

test('simplify swaps hard words and reports changes', () => {
  const r = simplify('Please utilize this form prior to purchase.')
  assert.ok(r.text.includes('use'))
  assert.ok(r.text.includes('before'))
  assert.ok(r.text.includes('buy'))
  assert.ok(r.changes.length >= 3)
})

test('empty text returns null stats', () => {
  assert.equal(readingStats('   '), null)
})
