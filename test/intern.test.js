/* Copyright (c) 2020-2026 Richard Rodger and other contributors, MIT License */
'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')

const { intern } = require('..')

test('make_msg', async () => {
  var msg0 = intern.make_msg('generate_key', { options: { tagsize: 8 } })
  assert.equal(typeof msg0, 'function')
})

test('make_ctx', async () => {
  var ctx0 = intern.make_ctx({}, {})
  assert.ok(null != ctx0)
  assert.equal(typeof ctx0, 'object')
})

test('equal_hash', async () => {
  var h0 = intern.runhash({ src: 'a', rounds: 11 })
  var h1 = intern.runhash({ src: 'b', rounds: 11 })

  assert.equal(intern.equal_hash(h0, h0), true)
  assert.equal(intern.equal_hash(h0, h1), false)

  // Different lengths, and stored values that are not a hash, do not throw.
  assert.equal(intern.equal_hash(h0, h0.slice(1)), false)
  assert.equal(intern.equal_hash(h0, ''), false)
  assert.equal(intern.equal_hash(h0, null), false)
  assert.equal(intern.equal_hash(h0, undefined), false)
})

test('parse_key', async () => {
  assert.deepEqual(intern.parse_key('t0.aA0-_'), {
    tag: 't0',
    core: 'aA0-_',
    valid: true,
  })

  assert.equal(intern.parse_key('t0').valid, false)
  assert.equal(intern.parse_key('t0.').valid, false)
  assert.equal(intern.parse_key('t0.a.b').valid, false)
  assert.equal(intern.parse_key('t0.a~b').valid, false)
  assert.equal(intern.parse_key('t0.a\n').valid, false)
})

test('generate_core', async () => {
  for (var keysize = 1; keysize < 40; keysize++) {
    var padlen = intern.calculate_base64padlen(keysize)
    var core = await intern.generate_core(keysize, padlen)

    // Every generated core is accepted, and is the unpadded base64 text.
    assert.equal(intern.parse_key('t0.' + core).valid, true)
    assert.equal(Buffer.from(core, 'base64url').length, keysize)
  }
})
