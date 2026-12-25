# Changes

## 0.2.0 2026-12-25

First entry of this change log. Earlier versions are on npm and in the git
history.

* Seneca 4: the peer dependency is `seneca` `^4.0.0`. 0.1.0 declared no peer
  and was written for Seneca 3.
* The entity peer dependency is `@seneca/entity` `^29.0.0`. Load it by its
  full name, `.use('@seneca/entity')`. `seneca-promisify` is not needed:
  Seneca 4 has promises built in (D4).
* Node.js 24 or later (`engines.node` `>=24`).
* The package can be loaded. 0.1.0 stopped with `Cannot find module
  './apikey-doc'`, because the `files` list named `apikey-docs.js`, which
  does not exist.
* Keys that were hashed by 0.1.0 still verify. The hash format is
  unchanged, and tests check it against hashes that 0.1.0 made.
* Messages are always checked. `owner` is a required string, `scope` is an
  optional string, and `key`, for `verify:key`, is a required string. None
  of them can be empty. Other properties are allowed. A message that breaks
  a rule is rejected with `act_invalid_msg`. 0.1.0 had these rules as Joi
  schemas (B2), and only used them when the plugins `doc` and `joi` were
  loaded too. If your owner ids are numbers, send them as strings: keys
  that 0.1.0 generated for the owner `1` verify with the owner `'1'`.
* The documented default `default` of `scope` is removed from the README. No
  version applied it. A key that was generated without a scope still
  verifies without a scope.
* `verify:key` compares the hashes in constant time.
* `verify:key` rejects a key with extra text after the second part, such as
  `<tag>.<core>.more`, and a key with characters that no generated key has.
  0.1.0 ignored the extra text. It also accepted, for an owner with a key
  for the scope `x~y`, a changed key for the scope `y`.
* `verify:key` still replies before the key statistics are saved, but a
  failure of that save is now logged as a warning. In 0.1.0 it was an
  unhandled rejection, which stops the process on Node.js 15 or later.
* Unknown options, and options of another type, stop the plugin with
  `invalid_plugin_option` (B13). Seneca 3 ignored unknown options.
* `apikey-doc.js` exports a plain object. The parameters are described by
  the message rules, which `@seneca/doc` 9 reads.
* The unused dependency `uuid` is removed, and `nid` is `^2.0.1`, the
  version that Seneca 4 uses. Its list of excluded words differs, so some
  tags are possible that were not, and the reverse. Existing tags are not
  affected.
* Tests run on `node:test` with `node:assert/strict`, and keep the line
  coverage threshold of 90%. `@hapi/lab`, `@hapi/code`, `seneca-joi`,
  `seneca-entity`, `seneca-promisify`, `@seneca/maintain` and `coveralls`
  are removed. The repository has an `.nvmrc` that selects Node.js 24.
* `.travis.yml`, the `TODO` workflow, which could not start, and the
  committed coverage report are removed.
