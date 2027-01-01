// Nur für pruefung/pruefe.mjs: fängt Anfragen an api.stripe.com ab und antwortet wie Stripe.
// Es entsteht nie eine echte Zahlung. Wird per NODE_OPTIONS geladen, die App selbst kennt diese Datei nicht.
const https = require('node:https')
const { EventEmitter } = require('node:events')
const { Readable } = require('node:stream')

const kaeufe = new Map()
const jetzt = () => Math.floor(Date.now() / 1000)
const kauf = (id, metadata, extra = {}) => ({
  id, object: 'checkout.session', payment_status: 'paid', created: jetzt(), metadata,
  payment_intent: { latest_charge: { created: jetzt(), refunded: false, ...extra.charge } }, ...extra.session,
})

function antworte(methode, pfad, body) {
  if (methode === 'POST' && pfad === '/v1/checkout/sessions') {
    const p = new URLSearchParams(body)
    const id = `cs_test_${kaeufe.size + 1}0000`
    const metadata = Object.fromEntries(['niche_id', 'firma', 'auftragNr'].map(k => [k, p.get(`metadata[${k}]`)]))
    kaeufe.set(id, kauf(id, metadata))
    // Statt zur Stripe-Seite geht es gleich "bezahlt" zurück. Den Betrag hängen wir zum Nachprüfen an.
    const url = p.get('success_url').replace('{CHECKOUT_SESSION_ID}', id) + '&betrag=' + p.get('line_items[0][price_data][unit_amount]')
    return [200, { id, object: 'checkout.session', url }]
  }
  // cs_test_<fall>__<werkzeug>, z. B. cs_test_erstattet__muster (Bindestriche als _)
  const id = pfad.match(/sessions\/([^?]+)/)?.[1]
  const [, fall, slug] = id?.match(/^cs_test_([a-z]+)__(\w+)$/) ?? []
  const m = { niche_id: slug?.replaceAll('_', '-'), auftragNr: 'X-1' }
  const faelle = {
    unbezahlt: () => kauf(id, m, { session: { payment_status: 'unpaid' } }),
    erstattet: () => kauf(id, m, { charge: { refunded: true } }),
    abgelaufen: () => kauf(id, m, { charge: { created: jetzt() - 49 * 3600 } }),
  }
  const k = fall ? faelle[fall]?.() : kaeufe.get(id)
  return k ? [200, k] : [404, { error: { type: 'invalid_request_error', code: 'resource_missing', message: 'No such session' } }]
}

const echt = https.request
https.request = function (opt, ...rest) {
  if (opt?.host !== 'api.stripe.com') return echt.call(this, opt, ...rest)
  const req = new EventEmitter()
  let body = ''
  req.setTimeout = req.setNoDelay = () => req
  req.write = t => { body += t; return true }
  req.destroy = () => req
  req.end = t => {
    if (t) body += t
    const [status, json] = antworte(opt.method, opt.path, body)
    const res = Readable.from([Buffer.from(JSON.stringify(json))])
    Object.assign(res, { statusCode: status, headers: { 'request-id': 'req_test' } })
    setImmediate(() => req.emit('response', res))
  }
  setImmediate(() => req.emit('socket', Object.assign(new EventEmitter(), { connecting: false })))
  return req
}
