/* Copyright (c) 2020-2026 Richard Rodger and other contributors, MIT License */
'use strict'

// The rules must come from the Joi copy that seneca-msg-test uses.
const { Joi, LN } = require('seneca-msg-test')

var print_calls = false

module.exports = [
  LN({
    name: 'k01',
    print: print_calls,
    pattern: 'generate:key',
    params: {
      owner: 'foo',
      scope: 'bar',
    },
    out: {
      ok: true,
      key: Joi.string(),
    },
  }),

  LN({
    print: print_calls,
    pattern: 'role:entity,cmd:list',
    params: {
      base: 'sys',
      name: 'apikey',
    },
    out: [
      {
        owner: 'foo',
        tag: Joi.string().length(8),
        pass: Joi.string().length(128),
        salt: Joi.string().length(32),
        tn_gen: Joi.number().required(),
        tn_vfy_hi: Joi.number().required(),
        tn_vfy_lo: Joi.number().required(),
        n_pass_key: Joi.number().required(),
        n_fail_key: Joi.number().required(),
        id: Joi.string().regex(/^foo~/).length(12),
      },
    ],
  }),

  LN({
    print: print_calls,
    pattern: 'verify:key',
    params: {
      owner: 'foo',
      scope: 'bar',
      key: 'not-a-key',
    },
    out: {
      ok: false,
    },
  }),

  LN({
    print: print_calls,
    pattern: 'verify:key',
    params: {
      owner: 'foo',
      scope: 'bar',
      key: '`k01:out.key`',
    },
    out: {
      ok: true,
    },
  }),

  LN({
    print: print_calls,
    pattern: 'verify:key',
    params: {
      owner: 'foo',
      scope: 'bar',
      key: '`k01:out.key`',
    },
    out: {
      ok: true,
    },
  }),

  LN({
    print: print_calls,
    pattern: 'verify:key',
    params: {
      owner: 'foo',
      scope: 'bar',
      key: '`$.k01.out.key.match(/^[^.]+/)[0]+".not-the-core"`',
    },
    out: {
      ok: false,
    },
  }),

  LN({
    print: print_calls,
    pattern: 'role:entity,cmd:list',
    params: {
      base: 'sys',
      name: 'apikey',
    },
    out: [
      {
        tn_gen: Joi.number().greater(0),
        n_pass_key: 2,
        n_fail_key: 1,
      },
    ],
    verify: (call) => {
      var k01 = call.result.out[0]

      // NOTE: very very small chance this can fail (incorrectly) if times were equal
      return k01.tn_vfy_lo < k01.tn_vfy_hi
    },
  }),
]
