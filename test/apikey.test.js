/* Copyright (c) 2020-2026 Richard Rodger and other contributors, MIT License */
'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')

const Seneca = require('seneca')
const PluginValidator = require('seneca-plugin-validator')

const Plugin = require('..')
const Shared = require('./shared')

// Keys and hashes made by the code of version 0.1.0, on Seneca 3.
const V010 = {
  default_options: {
    options: {},
    params: { owner: 'foo', scope: 'bar' },
    key: 'lawsq6vd.gPfkxFbvx1arO7cxRl1IZfJHbU48hCVufyFwv5HzwOY',
    entity: {
      owner: 'foo',
      tag: 'lawsq6vd',
      pass:
        'e56b8c0bb547a383756a861bc335e95656791030cc1c675c821940d3d04907e9' +
        '9d70b31a86894622e149aea9d2658ea23c16abf9b2e3ffbd46ac475a25a9a3b9',
      salt: '9d8a3a328ab6a3519ab04f90f3e8d05a',
      tn_gen: 1033901,
      tn_vfy_hi: 69408,
      tn_vfy_lo: 69408,
      n_pass_key: 1,
      n_fail_key: 0,
    },
  },

  no_scope: {
    options: {},
    params: { owner: 'foo' },
    key: 'lk2gy5pz.Zt8__4Q4bgm-zqnwjw0LeYXxEeCFJNUYz_OeueArI64',
    entity: {
      owner: 'foo',
      tag: 'lk2gy5pz',
      pass:
        'b5b720c2fe50f4120651e2eecf64f7cbc2626b29f5795ae17a64bf2541326041' +
        'f0cbb85613dbfdfad9835dc2de2517d5003bea80b6608707bdf8ed0f2fd8cbf6',
      salt: '907267f3812345620182d31121b4b962',
      tn_gen: 179529,
      tn_vfy_hi: 62430,
      tn_vfy_lo: 62430,
      n_pass_key: 1,
      n_fail_key: 0,
    },
  },

  custom_options: {
    options: {
      pepper: 'pepper0',
      rounds: 3,
      keysize: 33,
      tagsize: 5,
      salt: { bytelen: 8 },
    },
    params: { owner: 'foo', scope: 'bar' },
    key: 'wyt73.9arJK0kX7eZ7ya5EFwvx1eaF66ERgAQghklMI5H4HR3k',
    entity: {
      owner: 'foo',
      tag: 'wyt73',
      pass:
        '77d00070ff48800f7f3ed96163cbe5f2f8d985e614fc90d64533cfd9a232c091' +
        'bad2f8d88e76d75690dd0d56666b04cd21c17c63743bf08ebbd5baa619ede8de',
      salt: '257472c18c387fcb',
      tn_gen: 228127,
      tn_vfy_hi: 52020,
      tn_vfy_lo: 52020,
      n_pass_key: 1,
      n_fail_key: 0,
    },
  },
}

test('validate', PluginValidator(Plugin, module))

test('happy', async () => {
  var si = Shared.make_seneca()
  await si.ready()
  assert.ok(null != si.find_plugin('apikey'))

  // double load works
  si.use('../apikey')
  await si.ready()
  assert.ok(null != si.find_plugin('apikey'))
  await si.close()
})

test('options', async () => {
  var defaults = {
    test: false,
    keysize: 32,
    tagsize: 8,
    rounds: 11,
    salt: { bytelen: 16, format: 'hex' },
    pepper: '',
    generate_salt: Plugin.intern.generate_salt,
  }

  var si = Shared.make_seneca()
  await si.ready()
  var { errors, ...options } = si.find_plugin('apikey').options
  assert.deepEqual(options, defaults)
  await si.close()

  si = Shared.make_seneca({
    keysize: 16,
    tagsize: 4,
    salt: { bytelen: 4 },
    generate_salt: (options) => 'salt' + options.salt.bytelen,
  })
  var out = await si.post('sys:apikey,generate:key,owner:foo')
  assert.match(out.key, /^[0-9a-z]{4}\.[A-Za-z0-9_-]{22}$/)
  var [apikey] = await si.entity('sys/apikey').list$()
  assert.equal(apikey.salt, 'salt4')
  await si.close()
})

test('invalid-options', async () => {
  var load = (options) =>
    new Promise((resolve) => {
      Seneca({ legacy: false, debug: { undead: true } })
        .test(resolve)
        .quiet()
        .use('@seneca/entity')
        .use(Plugin, options)
    })

  for (var options of [
    { rounds: '11' },
    { pepper: 1 },
    { salt: { bytelen: '16' } },
    { peper: 'not-an-option' },
  ]) {
    assert.equal((await load(options)).code, 'invalid_plugin_option')
  }
})

// The hash format is fixed: a stored hash must verify in every later version.
for (const name of Object.keys(V010)) {
  test('hash-0.1.0-' + name, async () => {
    var { options, params, key, entity } = V010[name]
    var si = Shared.make_seneca(options)
    await si.ready()

    await si
      .entity('sys/apikey')
      .data$({ ...entity, id$: params.owner + '~' + entity.tag })
      .save$()

    var verify = (msg) =>
      si.post('sys:apikey,verify:key', { ...params, key, ...msg })

    assert.deepEqual(await verify(), { ok: true })

    var last = 'A' === key.slice(-1) ? 'B' : 'A'
    assert.deepEqual(await verify({ key: key.slice(0, -1) + last }), {
      ok: false,
      why: 'no-match',
    })
    assert.deepEqual(await verify({ scope: 'zed' }), {
      ok: false,
      why: 'no-match',
    })
    assert.deepEqual(await verify({ owner: 'zed' }), {
      ok: false,
      why: 'not-found',
    })

    await si.close()
  })
}

test('scope', async () => {
  var si = Shared.make_seneca()
  await si.ready()

  var { key } = await si.post('sys:apikey,generate:key,owner:foo')

  // A key without a scope verifies without a scope.
  var out = await si.post('sys:apikey,verify:key,owner:foo', { key })
  assert.deepEqual(out, { ok: true })

  // There is no default scope.
  out = await si.post('sys:apikey,verify:key,owner:foo,scope:default', { key })
  assert.deepEqual(out, { ok: false, why: 'no-match' })

  await si.close()
})

test('malformed-key', async () => {
  var si = Shared.make_seneca()
  await si.ready()

  var { key } = await si.post('sys:apikey,generate:key', {
    owner: 'foo',
    scope: 'x~y',
  })
  var verify = (key, scope) =>
    si.post('sys:apikey,verify:key', { owner: 'foo', scope, key })

  assert.deepEqual(await verify(key, 'x~y'), { ok: true })

  // Text after the key is not ignored.
  assert.deepEqual(await verify(key + '.zed', 'x~y'), {
    ok: false,
    why: 'no-match',
  })

  // A part of the scope cannot move into the key to get another scope.
  assert.deepEqual(await verify(key + '~x', 'y'), {
    ok: false,
    why: 'no-match',
  })

  assert.deepEqual(await verify(key.split('.')[0], 'x~y'), {
    ok: false,
    why: 'no-match',
  })
  assert.deepEqual(await verify('.', 'x~y'), { ok: false, why: 'not-found' })

  // The failures are counted.
  var [apikey] = await si.entity('sys/apikey').list$()
  assert.equal(apikey.n_pass_key, 1)
  assert.equal(apikey.n_fail_key, 3)

  await si.close()
})

test('message-rules', async () => {
  var si = Shared.make_seneca().quiet()
  await si.ready()

  var invalid = async (msg, params, path) =>
    assert.rejects(si.post('sys:apikey,' + msg, params), (err) => {
      assert.equal(err.code, 'act_invalid_msg')
      assert.deepEqual(
        err.details.props.map((prop) => prop.path),
        [path]
      )
      return true
    })

  // owner: a required string, not empty
  for (var msg of ['generate:key', 'verify:key']) {
    await invalid(msg, { key: 'a.b' }, 'owner')
    await invalid(msg, { key: 'a.b', owner: '' }, 'owner')
    await invalid(msg, { key: 'a.b', owner: 1 }, 'owner')
    await invalid(msg, { key: 'a.b', owner: null }, 'owner')

    // scope: an optional string, not empty
    await invalid(msg, { key: 'a.b', owner: 'foo', scope: '' }, 'scope')
    await invalid(msg, { key: 'a.b', owner: 'foo', scope: 1 }, 'scope')
    await invalid(msg, { key: 'a.b', owner: 'foo', scope: null }, 'scope')
  }

  // key: a required string, not empty
  await invalid('verify:key', { owner: 'foo' }, 'key')
  await invalid('verify:key', { owner: 'foo', key: '' }, 'key')
  await invalid('verify:key', { owner: 'foo', key: 1 }, 'key')
  await invalid('verify:key', { owner: 'foo', key: null }, 'key')

  // Other properties are allowed.
  var { ok, key } = await si.post('sys:apikey,generate:key', {
    owner: 'foo',
    zed: 1,
  })
  assert.equal(ok, true)
  var out = await si.post('sys:apikey,verify:key', {
    owner: 'foo',
    key,
    zed: 1,
  })
  assert.deepEqual(out, { ok: true })

  await si.close()
})

// The save of the statistics is not awaited. When it fails, the reply is the
// same, and there is no unhandled rejection (which fails this test).
test('stats-save-fails', async () => {
  var si = Shared.make_seneca().quiet()
  await si.ready()

  var { key } = await si.post('sys:apikey,generate:key,owner:foo')

  var saves = 0
  si.add('role:entity,cmd:save,base:sys,name:apikey', function (msg, reply) {
    saves++
    reply(new Error('save-failed'))
  })

  var entries = []
  si.on('log', (entry) => entries.push(entry))

  var out = await si.post('sys:apikey,verify:key,owner:foo', { key })
  assert.deepEqual(out, { ok: true })
  out = await si.post('sys:apikey,verify:key,owner:foo', { key: key + 'A' })
  assert.deepEqual(out, { ok: false, why: 'no-match' })

  await new Promise((resolve) => setTimeout(resolve, 50))
  assert.equal(saves, 2)
  entries = entries.filter((entry) => 'verify-stats-not-saved' === entry.case)
  assert.equal(entries.length, 2)
  assert.equal(entries[0].id, 'foo~' + key.split('.')[0])
  assert.equal(entries[0].err.message, 'save-failed')

  await si.close()
})
