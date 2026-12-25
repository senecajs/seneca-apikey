/* Copyright (c) 2020-2026 Richard Rodger and other contributors, MIT License */
'use strict'

const Seneca = require('seneca')

module.exports = {
  make_seneca: (options) => {
    // TODO hide logs of expected errors
    var seneca = Seneca({ legacy: false })
      .test()
      .use('@seneca/doc')
      .use('@seneca/entity')
      .use('../apikey', options || {})
    return seneca
  },
}
