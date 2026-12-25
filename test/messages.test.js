/* Copyright (c) 2020-2026 Richard Rodger and other contributors, MIT License */
'use strict'

const { test } = require('node:test')

const SenecaMsgTest = require('seneca-msg-test')

const Shared = require('./shared')

test('messages', async () => {
  var seneca = Shared.make_seneca()

  var run = SenecaMsgTest(seneca, {
    pattern: 'sys:apikey',
    print: false,
    log: false,

    // NOTE: order is significant
    calls: [].concat(require('./generate_key.calls.js')),
  })

  // TODO seneca-msg-test should handle this
  try {
    await run()
  } finally {
    await seneca.close()
  }
})
