// Prüft alle Werkzeuge, auch Entwürfe, im echten Browser: Seite, Handy, Kauf, PDF, Ratgeber, Sitemap.
// Aufruf: npm run pruefe    (braucht Playwright, zahlt nie echt, siehe stripe-ersatz.cjs)
import { spawn, execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { createHmac } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { mkdirSync, readFileSync } from 'node:fs'
import { pruefeRauchmelder } from './rauchmelder.mjs'

const wurzel = fileURLToPath(new URL('..', import.meta.url))
const bilder = process.env.BILDER
const PORT = process.env.PORT || '3457'
const U = `http://localhost:${PORT}`
const WEBHOOK = 'whsec_test'
const umgebung = {
  ...process.env, ENTWUERFE_ZEIGEN: '1', VERCEL_ENV: '', PORT,
  STRIPE_SECRET_KEY: 'sk_test_ersatz', STRIPE_WEBHOOK_SECRET: WEBHOOK,
}

let fehler = 0
const pruefer = zeilen => (gut, text, mehr = '') => {
  if (!gut) fehler++
  zeilen.push(`${gut ? '  ok  ' : 'FEHLER'} ${text}${gut || !mehr ? '' : `: ${mehr}`}`)
}
const hol = (pfad, opt) => fetch(U + pfad, { redirect: 'manual', ...opt })

execFileSync('npx', ['next', 'build'], { cwd: wurzel, env: umgebung, stdio: ['ignore', 'ignore', 'inherit'] })
const server = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', PORT], {
  cwd: wurzel, stdio: ['ignore', 'ignore', 'inherit'],
  env: { ...umgebung, NODE_OPTIONS: `--require ${JSON.stringify(wurzel + 'pruefung/stripe-ersatz.cjs')}` },
})
process.on('exit', () => server.kill())
for (let i = 0; i < 60; i++) {
  if (await hol('/handwerk/sitemap.xml').then(r => r.ok, () => false)) break
  await new Promise(r => setTimeout(r, 500))
}

const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch()
const register = readFileSync(`${wurzel}werkzeuge/formulare.tsx`, 'utf8')
const slugs = [...register.matchAll(/^ {2}'([a-z0-9-]+)': dynamic/gm)].map(m => m[1])
const zentral = await (await hol('/handwerk/sitemap.xml')).text()

const EIGENE = { 'rauchmelder-wartung': pruefeRauchmelder }

async function pruefeWerkzeug(slug, zeilen) {
  const ok = pruefer(zeilen)
  const P = `/handwerk/${slug}`
  const live = /status: 'live'/.test(readFileSync(`${wurzel}werkzeuge/${slug}/definition.ts`, 'utf8'))
  const imRegister = () => ok(zentral.includes(`<loc>https://flow-gen.ai${P}</loc>`) === live, live ? 'Steht in der zentralen Sitemap' : 'Entwurf, steht nicht in der zentralen Sitemap')
  // Werkzeuge mit eigener Seite bringen ihre eigene Prüfung mit
  if (slug in EIGENE) {
    await EIGENE[slug]({ U, browser, hol, ok, bilder, slug })
    imRegister()
    return
  }
  const kontext = await browser.newContext({ viewport: { width: 1200, height: 900 }, acceptDownloads: true })
  // Schriften und andere fremde Dateien braucht die Prüfung nicht
  await kontext.route(u => u.hostname !== 'localhost', r => r.abort())
  const seite = await kontext.newPage()
  const meldungen = []
  seite.on('pageerror', e => meldungen.push(e.message))
  seite.on('response', r => { if (r.status() >= 400) meldungen.push(`${r.status()} ${r.url()}`) })

  const antwort = await seite.goto(U + P, { waitUntil: 'networkidle' })
  ok(antwort.ok(), 'Seite lädt')
  const html = await antwort.text()
  ok(html.includes('<h1'), 'Inhalt steht schon im HTML (wichtig für Google)')
  ok(html.includes(`rel="canonical" href="https://flow-gen.ai${P}"`), 'Adresse für Google stimmt')

  // Jedes Textfeld füllen, damit sich zeigt, ob beim Bezahlen etwas verloren geht
  const texte = seite.locator('.tool-feld-text input, .tool-feld-langtext textarea')
  for (let i = 0; i < await texte.count(); i++) await texte.nth(i).fill(`Prüftext ${i}`)
  const stand = () => seite.$$eval('.tool-feld input, .tool-feld textarea, .tool-feld select, .tool-zeile input', l => l.map(x => x.type === 'checkbox' ? x.checked : x.value))
  if (slug === 'elektro-regiezettel') await vorDemKauf(seite, ok)
  const vorher = JSON.stringify(await stand())
  if (bilder) { mkdirSync(bilder, { recursive: true }); await seite.screenshot({ path: `${bilder}/${slug}-rechner.png`, fullPage: true }) }

  // Vorschau am Handy: Blatt ist zu sehen, kein Kauffenster davor, Schließen führt zurück
  await seite.setViewportSize({ width: 360, height: 740 })
  const vorschau = seite.getByRole('dialog', { name: 'Vorschau' })
  await seite.getByRole('button', { name: 'Kostenlose Vorschau' }).click()
  await vorschau.locator('canvas').first().waitFor()
  await seite.waitForTimeout(2000)
  ok(await seite.getByRole('dialog').count() === 1 && await vorschau.locator('canvas').first().isVisible(), 'Vorschau zeigt das Blatt, kein Kauffenster von selbst')
  if (bilder) { mkdirSync(bilder, { recursive: true }); await seite.screenshot({ path: `${bilder}/${slug}-vorschau.png` }) }
  await vorschau.getByRole('button', { name: /Schließen/ }).click()
  await vorschau.waitFor({ state: 'detached' })
  ok(seite.url() === U + P, 'Vorschau lässt sich schließen')
  await seite.getByRole('button', { name: 'Kostenlose Vorschau' }).click()
  await vorschau.waitFor()
  await seite.goBack()
  await vorschau.waitFor({ state: 'detached' })
  ok(seite.url() === U + P, 'Zurück-Taste schließt die Vorschau')
  await seite.getByRole('button', { name: /^PDF kaufen/ }).click()
  const fenster = seite.getByRole('dialog', { name: 'PDF kaufen' })
  await fenster.getByRole('button', { name: 'Schließen' }).click()
  ok(await fenster.count() === 0, 'Kauffenster nur auf Klick und schließbar')
  await seite.getByRole('button', { name: 'Kostenlose Vorschau' }).click()
  await vorschau.getByRole('button', { name: /^PDF kaufen/ }).click()
  const kaufen = seite.getByRole('button', { name: /Jetzt kaufen/ })
  await kaufen.waitFor()
  const preis = (await seite.content()).match(/(\d+,\d\d) €/)[1]
  const [gekauft] = await Promise.all([seite.waitForURL(/betrag=/, { waitUntil: 'commit' }).then(() => seite.url()), kaufen.click()])
  ok(Number(new URL(gekauft).searchParams.get('betrag')) === Math.round(parseFloat(html.match(/"price":"([\d.]+)"/)[1]) * 100), `Abbuchung wie angezeigt (${preis} €)`)
  const laden = seite.getByRole('button', { name: /PDF herunterladen/ })
  await laden.waitFor()
  ok(JSON.stringify(await stand()) === vorher, 'Eingaben sind nach dem Bezahlen noch da')
  const [datei] = await Promise.all([seite.waitForEvent('download'), laden.click()])
  const pdf = readFileSync(await datei.path())
  ok(pdf.subarray(0, 5).toString() === '%PDF-' && pdf.length > 3000, `PDF kommt an (${datei.suggestedFilename()})`)
  if (bilder) await datei.saveAs(`${bilder}/${slug}.pdf`)
  if (slug === 'elektro-regiezettel') await nachDemKauf(seite, ok, pdf.toString('latin1'), laden)
  ok(!meldungen.length, 'Keine Fehler im Browser', meldungen.join(' | '))

  const id = new URL(gekauft).searchParams.get('session_id')
  const fremd = slugs.find(s => s !== slug && !(s in EIGENE))
  if (fremd) ok((await hol(`/handwerk/${fremd}/api/kauf?session_id=${id}`)).status === 404, `Kauf gilt nicht für ${fremd}`)
  for (const [fall, status] of [['unbezahlt', 402], ['erstattet', 403], ['abgelaufen', 410]]) {
    const r = await hol(`${P}/api/pdf`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: `cs_test_${fall}__${slug.replaceAll('-', '_')}`, formData: await entwurf(seite, slug) }),
    })
    ok(r.status === status, `Kein PDF, wenn ${fall}`, String(r.status))
  }

  const handy = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await handy.route(u => u.hostname !== 'localhost', r => r.abort())
  const h = await handy.newPage()
  const eigene = (await (await hol(`${P}/sitemap.xml`)).text()).match(/(?<=<loc>https:\/\/flow-gen\.ai)[^<]+/g) ?? []
  ok(eigene.includes(P), 'Eigene Sitemap')
  const kaputt = [], breit = []
  for (const s of eigene) {
    const r = await h.goto(U + s, { waitUntil: 'load' })
    if (!r.ok()) kaputt.push(s)
    if (await h.evaluate(() => document.documentElement.scrollWidth > innerWidth)) breit.push(s)
    for (const z of await h.$$eval('a[href^="/handwerk"]', l => l.map(a => a.getAttribute('href')))) {
      if (!(await hol(z)).ok) kaputt.push(`${s} -> ${z}`)
    }
  }
  ok(!kaputt.length, `${eigene.length} Seiten und ihre Links erreichbar`, kaputt.join(', '))
  ok(!breit.length, 'Passt auf ein schmales Handy (360 px)', breit.join(', '))
  await h.goto(U + P, { waitUntil: 'networkidle' })
  const klein = await h.$$eval('.tool-feld input:not([type=checkbox]), .tool-feld textarea, .tool-feld select, .tool-zeile input', l => l.filter(x => parseFloat(getComputedStyle(x).fontSize) < 16).length)
  ok(klein === 0, 'Felder am Handy groß genug (iPhone zoomt nicht)')
  if (bilder) await h.screenshot({ path: `${bilder}/${slug}-handy.png`, fullPage: true })

  imRegister()
  await kontext.close(); await handy.close()
}

// Drei Werkzeuge gleichzeitig. Ein Abbruch bei einem hält die anderen nicht auf.
const offen = [...slugs]
await Promise.all([1, 2, 3].map(async () => {
  for (let slug; (slug = offen.shift());) {
    const zeilen = [`\n${slug}`]
    await pruefeWerkzeug(slug, zeilen).catch(e => { fehler++; zeilen.push(`FEHLER abgebrochen: ${e.message}`) })
    console.log(zeilen.join('\n'))
  }
}))

const alt = ['\nAlte Adressen des Regiezettels']
const ok = pruefer(alt)
for (const p of ['/', '/ratgeber', '/regiezettel-vorlage', '/regiezettel-vorlage.pdf', '/sitemap.xml']) {
  ok((await hol(p)).status === 200, p)
}
ok((await hol('/api/kauf?session_id=x')).status === 404, '/api/kauf antwortet')
ok((await hol('/gibt-es-nicht')).status === 404 && (await hol('/handwerk/gibt-es-nicht')).status === 404, 'Unbekannte Adressen ergeben 404')
const ereignis = JSON.stringify({ id: 'evt_1', object: 'event', type: 'checkout.session.completed', data: { object: { metadata: {} } } })
const t = Math.floor(Date.now() / 1000)
const signatur = `t=${t},v1=${createHmac('sha256', WEBHOOK).update(`${t}.${ereignis}`).digest('hex')}`
for (const p of ['/api/webhook', '/handwerk/elektro-regiezettel/api/webhook']) {
  ok((await hol(p, { method: 'POST', body: ereignis, headers: { 'stripe-signature': signatur } })).status === 200, `Stripe-Webhook ${p}`)
}

console.log(alt.join('\n'))
await browser.close()
console.log(fehler ? `\n${fehler} Fehler` : '\nAlles in Ordnung')
process.exit(fehler ? 1 : 0)

async function entwurf(seite, slug) {
  return seite.evaluate(s => JSON.parse(localStorage.getItem(`${s}_entwurf`) ?? localStorage.getItem('rz_entwurf')), slug)
}

/** Regiezettel: Zeiten, Unterschrift auf dem Handy, Sperre danach */
async function vorDemKauf(seite, ok) {
  const zeile = seite.locator('.tool-zeile:not(.tool-zeile-kopf)').first()
  await zeile.locator('input').nth(0).fill('A. Beispiel')
  await zeile.locator('input').nth(1).fill('07:30')
  await zeile.locator('input').nth(2).fill('16:00')
  await zeile.locator('input').nth(3).fill('30')
  ok(await seite.getByText('8 h', { exact: true }).isVisible() && !await seite.getByLabel('Stundenlohn (€/h)').count(), 'Stunden werden gerechnet, Preise sind aus')
  await seite.getByRole('button', { name: 'Material hinzufügen' }).click()
  await seite.getByPlaceholder('NYM-J 3x1,5').fill('Beispielleitung')
  const name = seite.getByLabel('Name / Firma')
  const vorher = await name.inputValue()
  await name.fill('')
  await seite.getByRole('button', { name: 'Unterschreiben' }).first().click()
  const warnung = seite.locator('.unterschrift .tool-fehlt')
  ok(await warnung.isVisible() && !await seite.locator('canvas').count(), 'Fehlende Angaben werden vor der Unterschrift gemeldet')
  await warnung.getByRole('link', { name: /^Auftraggeber/ }).click()
  ok(await name.evaluate(x => x === document.activeElement), 'Sprung zum fehlenden Feld')
  await name.fill(vorher)
  await seite.getByRole('button', { name: 'Unterschreiben' }).first().click()
  await seite.getByRole('button', { name: 'Übernehmen' }).click()
  ok(await seite.locator('canvas').isVisible(), 'Leeres Feld zählt nicht als Unterschrift')
  const flaeche = seite.locator('canvas')
  await flaeche.scrollIntoViewIfNeeded()
  const r = await flaeche.boundingBox()
  await seite.mouse.move(r.x + 20, r.y + r.height / 2)
  await seite.mouse.down()
  for (const [x, y] of [[60, 0.2], [90, 0.8], [140, 0.3], [200, 0.7], [260, 0.4]]) await seite.mouse.move(r.x + x, r.y + r.height * y, { steps: 4 })
  await seite.mouse.up()
  await seite.getByRole('button', { name: 'Übernehmen' }).click()
  ok(await seite.getByLabel('Was wurde gemacht?').isDisabled() && await zeile.locator('input').nth(1).isDisabled(), 'Nach der Unterschrift ist das Unterschriebene gesperrt')
  await seite.reload({ waitUntil: 'networkidle' })
  ok(await seite.getByAltText('Unterschrift Auftraggeber').isVisible() && await seite.getByPlaceholder('NYM-J 3x1,5').inputValue() === 'Beispielleitung', 'Alles bleibt nach dem Neuladen')
}

async function nachDemKauf(seite, ok, ohne, laden) {
  ok(/\d{4}  .  /.test(ohne) && !ohne.includes("0 km") && ohne.includes('A. Beispiel') && ohne.includes('Beispielleitung') && !/Gesamtbetrag|GESAMTBETRAG|EP netto/.test(ohne) && ohne.includes('/Subtype /Image'), 'PDF ohne Preise, mit Zeiten, Material und Unterschrift')
  await seite.getByLabel('Preise mit auf den Zettel').check()
  await seite.locator('.tool-zeile input[type=number]').last().fill('2.5')
  const [d] = await Promise.all([seite.waitForEvent('download'), laden.click()])
  const mit = readFileSync(await d.path()).toString('latin1')
  ok(mit.includes('GESAMTBETRAG') && mit.includes('EP netto') && mit.includes('nicht die Preise'), 'PDF mit Preisen, wenn eingeschaltet, mit Hinweis zur Unterschrift')
  if (bilder) await d.saveAs(`${bilder}/${'elektro-regiezettel'}-mit-preisen.pdf`)
  await seite.getByLabel('Preise mit auf den Zettel').uncheck()
}
