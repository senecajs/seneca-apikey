// NOTE: the parameters are not described here. Seneca reads their rules from
// the message definitions in apikey.js, and so does @seneca/doc.

module.exports = {
  messages: {
    generate_key: {
      desc: 'Generate a new API key.',
      reply_desc: {
        ok: '`true` if successful',
        key: 'key string',
      },
    },

    verify_key: {
      desc: 'Verify an API key.',
      reply_desc: {
        ok: '`true` if verified',
        why: 'explanation code',
      },
    },
  },
}
