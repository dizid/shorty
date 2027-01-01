import { test } from 'node:test'
import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import { safeUrl, newCode, isCode, CODE_LENGTH } from '../src/links.js'

test('rejects every scheme other than http and https', () => {
  for (const bad of [
    'javascript:alert(1)', 'JavaScript:alert(1)', ' javascript:alert(1)', 'java\tscript:alert(1)',
    'data:text/html,<script>alert(1)</script>', 'vbscript:x', 'file:///etc/passwd',
    'ftp://example.com', '//example.com', 'example.com', 'http:example.com', '', null
  ]) assert.equal(safeUrl(bad), '', String(bad))
})

test('rejects disguised hosts and oversized addresses', () => {
  assert.equal(safeUrl('https://paypal.com@evil.example/login'), '')
  assert.equal(safeUrl('https://user:pw@evil.example'), '')
  assert.equal(safeUrl('https://'), '')
  assert.equal(safeUrl('https://example.com/' + 'a'.repeat(2100)), '')
})

test('accepts and normalises web addresses', () => {
  assert.equal(safeUrl(' HTTPS://Example.com '), 'https://example.com/')
  assert.equal(safeUrl('http://example.com/a?b=c@d#e'), 'http://example.com/a?b=c@d#e')
  // Cyrillic "a" look-alike becomes visible as punycode
  assert.match(safeUrl('https://p\u0430ypal.com'), /^https:\/\/xn--/)
})

test('codes are long, random and valid document ids', () => {
  const codes = new Set(Array.from({ length: 1000 }, () => newCode(webcrypto)))
  assert.equal(codes.size, 1000)
  for (const code of codes) assert.match(code, new RegExp(`^[a-z2-7]{${CODE_LENGTH}}$`))
  assert.ok([...codes].every(isCode))
  for (const bad of ['a/b', '..', '', 'A', 'a'.repeat(33)]) assert.equal(isCode(bad), false)
})
