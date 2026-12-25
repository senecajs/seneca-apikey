![Seneca](http://senecajs.org/files/assets/seneca-logo.png)
> A [Seneca.js](http://senecajs.org) plugin

# @seneca/apikey

[![npm version](https://img.shields.io/npm/v/@seneca/apikey.svg)](https://npmjs.com/package/@seneca/apikey)
[![build](https://github.com/senecajs/seneca-apikey/actions/workflows/build.yml/badge.svg)](https://github.com/senecajs/seneca-apikey/actions/workflows/build.yml)
[![Known Vulnerabilities](https://snyk.io/test/github/senecajs/seneca-apikey/badge.svg)](https://snyk.io/test/github/senecajs/seneca-apikey)
[![Maintainability](https://api.codeclimate.com/v1/badges/79f285a2bfb61305af0f/maintainability)](https://codeclimate.com/github/senecajs/seneca-apikey/maintainability)
[![DeepScan grade](https://deepscan.io/api/teams/5016/projects/11602/branches/173763/badge/grade.svg)](https://deepscan.io/dashboard#view=project&tid=5016&pid=11602&bid=173763)

| ![Voxgig](https://www.voxgig.com/res/img/vgt01r.png) | This open source module is sponsored and supported by [Voxgig](https://www.voxgig.com). |
|---|---|

## Install

```sh
npm install seneca@^4 @seneca/entity @seneca/apikey
```

Version 0.2 needs Seneca 4 and Node.js 24 or later. It stores the keys
with the [@seneca/entity](https://www.npmjs.com/package/@seneca/entity)
plugin, version 29 or later.

## Quick Example

Generate an API key for an owner, and then verify it:

```js
const Seneca = require('seneca')

async function main() {
  const seneca = Seneca().use('@seneca/entity').use('@seneca/apikey')
  await seneca.ready()

  const { key } = await seneca.post('sys:apikey,generate:key', {
    owner: 'alice',
    scope: 'read',
  })
  console.log(key) // give this to the owner, only a hash of it is stored

  const good = await seneca.post('sys:apikey,verify:key', {
    owner: 'alice',
    scope: 'read',
    key,
  })
  console.log(good) // { ok: true }

  const bad = await seneca.post('sys:apikey,verify:key', {
    owner: 'alice',
    scope: 'write',
    key,
  })
  console.log(bad) // { ok: false, why: 'no-match' }

  await seneca.close()
}

main()
```

## More Examples

Because Seneca treats messages as first-class citizens, 90% of unit
testing can be implemented with message scenarios that also provide
detailed usage examples:

- [generate_key](test/generate_key.calls.js)

<!--START:options-->

### Options

- `test` : boolean <i><small>false</small></i>
- `keysize` : number <i><small>32</small></i>
- `tagsize` : number <i><small>8</small></i>
- `rounds` : number <i><small>11</small></i>
- `salt.bytelen` : number <i><small>16</small></i>
- `salt.format` : string <i><small>"hex"</small></i>
- `pepper` : string <i><small>""</small></i>
- `generate_salt` : function <i><small>generate_salt</small></i>

Set plugin options when loading with:

```js
seneca.use('@seneca/apikey', { name: value, ... })
```
<small>Note: <code>foo.bar</code> in the list above means
<code>{ foo: { bar: ... } }</code></small>

<!--END:options-->

<!--START:action-list-->

### Action Patterns

- [sys:apikey,generate:key](#-sysapikeygeneratekey-)
- [sys:apikey,verify:key](#-sysapikeyverifykey-)

<!--END:action-list-->

<!--START:action-desc-->

### Action Descriptions

#### &laquo; `sys:apikey,generate:key` &raquo;

Generate a new API key.

##### Parameters

- _owner_ : string (required)
- _scope_ : string (optional)

##### Replies With

```js
{
  ok: '`true` if successful',
  key: 'key string'
}
```
---

#### &laquo; `sys:apikey,verify:key` &raquo;

Verify an API key.

##### Parameters

- _owner_ : string (required)
- _scope_ : string (optional)
- _key_ : string (required)

##### Replies With

```js
{
  ok: '`true` if verified',
  why: 'explanation code'
}
```
---

<!--END:action-desc-->

The owner and the scope are part of the hash of a key. Verify a key with the
same `owner` and `scope` that it was generated with. There is no default
scope: a key that was generated without a scope verifies only without one.

The values of `why` are `not-found`, when the owner has no key with this tag,
and `no-match`, when the key or the scope is wrong. A message without a valid
`owner` or `key` is rejected with the error code `act_invalid_msg`.

## Motivation

## Support

If you're using this module and need help, you can:

- Post a [github issue](https://github.com/senecajs/seneca-apikey/issues)
- Tweet to [@senecajs](http://twitter.com/senecajs)
- Ask on the [Gitter](https://gitter.im/senecajs/seneca)

## API

## Contributing

The [Senecajs org](https://github.com/senecajs/) encourages open participation. If you feel you can help in any way, be it with documentation, examples, extra testing, or new features please get in touch.

## Background

### License

Copyright (c) 2010-2020, Richard Rodger and other contributors.
Licensed under [MIT][].

[mit]: ./LICENSE
[seneca.js]: https://www.npmjs.com/package/seneca
[senecajs org]: https://github.com/senecajs/
