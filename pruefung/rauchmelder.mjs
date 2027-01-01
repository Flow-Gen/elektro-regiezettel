// Prüft die Rauchmelder-Wartung mit den vier Testfällen aus der Fachvorlage.
import { readFileSync, mkdirSync } from 'node:fs'

const vor = (jahre, monate) => {
  const d = new Date()
  d.setFullYear(d.getFullYear() - jahre, d.getMonth() + monate, 15)
  return d.toLocaleDateString('sv-SE')
}

/** Testfall 1 und 2: 3 Wohnungen, 9 Melder, eine ohne Zugang, ein alter Melder. Alles erfunden. */
export function beispiel() {
  const heute = new Date().toLocaleDateString('sv-SE')
  const raeume = ['Flur', 'Schlafzimmer', 'Kinderzimmer']
  const wohnung = (n, bezeichnung, bewohner, zugang) => {
    const melder = raeume.map((raum, i) => ({
      id: `m${n}${i}`, raum, typ: 'Beispielmelder RM 10', serie: `SN-${n}0${i + 1}`, tausch: '', bauweise: 'A',
      inbetrieb: n === 1 && i === 0 ? vor(10, 2) : vor(3, 0),
    }))
    const checks = zugang === 'da' ? Object.fromEntries(melder.map((m, i) => [m.id, {
      punkte: Array(7).fill('ok').map((p, k) => (n === 2 && i === 1 && k === 4 ? 'mangel' : p)),
      getauscht: false, neueSerie: '', neuesDatum: '', batterie: false, bemerkung: '',
      massnahme: n === 2 && i === 1 ? 'Melder tauschen' : '', frist: n === 2 && i === 1 ? heute : '',
    }])) : {}
    return {
      id: `w${n}`, bezeichnung, bewohner, melder,
      pruefung: {
        datum: heute, pruefer: 'Erika Beispiel', zugang, raeume: '', checks, nutzung: zugang === 'da' ? 'nein' : '',
        alleRaeume: zugang === 'da' ? 'ja' : '', maengel: '', gesamt: zugang === 'da' ? (n === 2 ? 'nein' : 'ja') : '',
        naechste: '', signPruefer: '', signBewohner: '', nichtAngetroffen: zugang !== 'da',
      },
    }
  }
  return {
    firma: { name: 'Elektro Muster GmbH', anschrift: 'Werkstattweg 1', ort: '12345 Musterstadt', telefon: '030 000000', email: 'info@example.com', logo: '', pruefer: 'Erika Beispiel' },
    objekte: [{
      id: 'haus1', auftraggeber: 'Hausverwaltung Beispiel', strasse: 'Lindenstraße 4', ort: '12345 Musterstadt', name: '',
      wohnungen: [wohnung(1, 'EG links', 'Familie Erfunden', 'da'), wohnung(2, '1. OG links', 'Herr Ausgedacht', 'da'), wohnung(3, '2. OG links', 'Frau Fiktiv', 'keiner')],
    }],
  }
}

export async function pruefeRauchmelder({ U, browser, hol, ok, bilder, slug }) {
  const P = `/handwerk/${slug}`
  const kontext = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, acceptDownloads: true })
  await kontext.route(u => u.hostname !== 'localhost', r => r.abort())
  const s = await kontext.newPage()
  const meldungen = []
  s.on('pageerror', e => meldungen.push(e.message))
  s.on('dialog', d => d.accept())
  const antwort = await s.goto(U + P, { waitUntil: 'networkidle' })
  ok(antwort.ok(), 'Seite lädt')
  const html = await antwort.text()
  ok(html.includes('<h1') && html.includes(`rel="canonical" href="https://flow-gen.ai${P}"`), 'Inhalt steht im HTML, Adresse für Google stimmt')

  const breit = []
  const pruefeBreite = async wo => { if (await s.evaluate(() => document.documentElement.scrollWidth > innerWidth)) breit.push(wo) }
  const knopf = name => s.getByRole('button', { name, exact: typeof name === 'string' })
  const feld = name => s.getByLabel(name, { exact: true })
  const lade = async (name, datei) => {
    const [d] = await Promise.all([s.waitForEvent('download'), knopf(name).click()])
    if (bilder) { mkdirSync(bilder, { recursive: true }); await d.saveAs(`${bilder}/${datei ?? d.suggestedFilename()}`) }
    return { name: d.suggestedFilename(), inhalt: readFileSync(await d.path()) }
  }
  // Text im PDF (unkomprimiert abgelegt)
  const text = d => d.inhalt.toString('latin1')
  const schliesse = async () => { await knopf('Zurück').click() }

  // Von Hand anlegen, wie ein neuer Nutzer
  await knopf('+ Haus anlegen').click()
  await feld('Straße und Nr. *').fill('Probeweg 1')
  await knopf('+ Wohnung anlegen').click()
  await feld('Bezeichnung *').fill('EG')
  await feld('Raum *').fill('Flur')
  await pruefeBreite('Melder')
  await knopf('Zum Rundgang →').click()
  await s.getByRole('group', { name: 'Zugang *' }).getByRole('button', { name: 'angetroffen' }).click()
  await knopf('Offene Punkte: in Ordnung').click()
  await s.getByRole('group', { name: /^5\./ }).getByRole('button', { name: 'Mangel' }).click()
  await s.getByRole('group', { name: 'Gesamtergebnis' }).getByRole('button', { name: 'Bestanden', exact: true }).click()
  ok(await s.getByRole('alert').filter({ hasText: 'Mangel' }).isVisible(), 'Warnt bei „Bestanden“ mit offenem Mangel')
  await pruefeBreite('Rundgang')
  const p1 = await lade('↓ Protokoll als PDF')
  ok(text(p1).startsWith('%PDF-') && text(p1).includes('Probeweg 1'), 'Gratis: Protokoll als PDF')
  await s.reload({ waitUntil: 'networkidle' })
  ok(await s.getByRole('heading', { name: 'EG' }).isVisible(), 'Eingaben bleiben nach dem Neuladen')
  await knopf(/Am Handy unterschreiben/).click()
  ok(await s.getByRole('dialog').isVisible(), 'Unterschrift am Handy nur mit Freischaltung')
  await schliesse()
  await s.goto(`${U}${P}#`)
  await knopf('+ Haus anlegen').click()
  ok(await s.getByRole('dialog').isVisible(), 'Zweites Haus nur mit Freischaltung')
  await schliesse()

  // Beispieldatei laden: 3 Wohnungen sind ohne Kauf zu groß
  const datei = { name: 'liste.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(beispiel())) }
  await s.locator('input[accept*=json]').setInputFiles(datei)
  await s.getByRole('link', { name: /Lindenstraße 4/ }).click()
  await knopf('+ Wohnung anlegen').click()
  ok(await s.getByRole('dialog').isVisible(), 'Dritte Wohnung und mehr nur mit Freischaltung')
  await schliesse()
  await knopf('↓ Sammelbericht als PDF').click()
  ok(await s.getByRole('dialog').isVisible(), 'Sammelbericht für große Häuser nur mit Freischaltung')
  const leer = await schliesse().then(() => lade('↓ Leere Liste zum Ausdrucken', 'rauchmelder-leere-liste.pdf'))
  ok(text(leer).startsWith('%PDF-'), 'Leere Liste ist gratis')

  // Kaufen
  await knopf('Freischalten für 19,00 €').click()
  const [zurueck] = await Promise.all([s.waitForURL(/betrag=/, { waitUntil: 'commit' }).then(() => s.url()), knopf('Jetzt freischalten →').click()])
  ok(new URL(zurueck).searchParams.get('betrag') === '1900', 'Abbuchung 19,00 €')
  await s.getByText('Freigeschaltet ✓').waitFor()
  await s.getByRole('link', { name: /Lindenstraße 4/ }).click()
  await s.locator('.rw-stand').waitFor()
  const zahlen = await s.locator('.rw-stand').innerText()
  ok(zahlen.includes('2 von 3 Wohnungen geprüft, 1 ohne Zugang.') && zahlen.includes('9 Melder: 5 in Ordnung, 1 mit Mangel, 3 nicht geprüft.'), 'Testfall 1: Zählung mit Wohnung ohne Zugang', zahlen)
  ok(zahlen.includes('1 Melder muss in den nächsten 12 Monaten'), 'Testfall 2: Tausch in den nächsten 12 Monaten', zahlen)
  await pruefeBreite('Haus')
  if (bilder) await s.screenshot({ path: `${bilder}/rauchmelder-haus.png`, fullPage: true })
  const bericht = await lade('↓ Sammelbericht als PDF', 'rauchmelder-sammelbericht.pdf')
  ok(text(bericht).includes('Lindenstra') && !/Erfunden|Ausgedacht|Fiktiv/.test(text(bericht)), 'Sammelbericht ohne Bewohnernamen')
  const ics = await lade(/↓ Termin/)
  ok(ics.inhalt.toString().includes('BEGIN:VEVENT') && !/Erfunden|Ausgedacht|Fiktiv/.test(ics.inhalt.toString()), 'Termin für den Kalender, ohne Namen')

  await s.getByRole('link', { name: /EG links/ }).click()
  await knopf('Unterschreiben').first().click()
  const flaeche = s.locator('canvas')
  await flaeche.scrollIntoViewIfNeeded()
  const r = await flaeche.boundingBox()
  await s.mouse.move(r.x + 20, r.y + 60)
  await s.mouse.down()
  for (const [x, y] of [[60, 20], [90, 80], [130, 30], [170, 70], [230, 40]]) await s.mouse.move(r.x + x, r.y + y, { steps: 4 })
  await s.mouse.up()
  await knopf('Übernehmen').click()
  if (bilder) await s.screenshot({ path: `${bilder}/rauchmelder-rundgang.png`, fullPage: true })
  const p2 = await lade('↓ Protokoll als PDF', 'rauchmelder-protokoll.pdf')
  ok(text(p2).includes('Familie Erfunden'), 'Protokoll je Wohnung mit Bewohner und Unterschrift')

  // Testfall 3: neue Prüfung
  await s.goto(`${U}${P}#haus1`)
  await knopf('Neue Prüfung beginnen').click()
  const neu = await s.evaluate(() => JSON.parse(localStorage.getItem('rwm_bestand')).objekte[0].wohnungen)
  ok(neu.length === 3 && neu.every(w => w.melder.length === 3 && !Object.keys(w.pruefung.checks).length && !w.pruefung.signPruefer && !w.pruefung.datum),
    'Testfall 3: Bestand bleibt, Ergebnisse und Unterschriften leer')

  // Testfall 4: Bauweise C
  await s.getByRole('link', { name: /EG links/ }).click()
  await knopf('1. Melder').click()
  await s.getByLabel('Bauweise').first().selectOption('C')
  await knopf('Zum Rundgang →').click()
  await s.getByRole('group', { name: 'Zugang *' }).getByRole('button', { name: 'angetroffen' }).click()
  ok(await feld('Nächste Inspektion').inputValue() === '', 'Testfall 4: Bauweise C ohne automatischen Termin')

  // Sicherungsdatei nimmt die Freischaltung mit
  const sicherung = await lade('Liste als Datei sichern', 'rauchmelder-sicherung.json')
  await s.evaluate(() => localStorage.clear())
  await s.goto(`${U}${P}`)
  await s.reload({ waitUntil: 'networkidle' })
  await s.locator('input[accept*=json]').setInputFiles({ name: 'sicherung.json', mimeType: 'application/json', buffer: sicherung.inhalt })
  await s.getByText('Freigeschaltet ✓').waitFor()
  ok(true, 'Gesicherte Datei bringt Liste und Freischaltung auf ein anderes Gerät')

  // Erstatteter Kauf schaltet nichts frei
  await s.evaluate(() => localStorage.clear())
  await s.goto(`${U}${P}?session_id=cs_test_erstattet__${slug.replaceAll('-', '_')}`, { waitUntil: 'networkidle' })
  ok(!await s.getByText('Freigeschaltet ✓').isVisible() && await s.locator('.rw-meldung').isVisible(), 'Erstatteter Kauf schaltet nicht frei')
  ok((await hol(`${P}/api/kauf?session_id=cs_test_abgelaufen__${slug.replaceAll('-', '_')}`)).status === 200, 'Freischaltung läuft nicht ab')
  ok((await hol(`${P}/api/kauf?session_id=cs_test_unbezahlt__${slug.replaceAll('-', '_')}`)).status === 402, 'Unbezahlt schaltet nicht frei')
  ok((await hol(`/handwerk/elektro-regiezettel/api/kauf?session_id=cs_test_abgelaufen__${slug.replaceAll('-', '_')}`)).status === 404, 'Kauf gilt nicht für andere Werkzeuge')

  const eigene = (await (await hol(`${P}/sitemap.xml`)).text()).match(/(?<=<loc>https:\/\/flow-gen\.ai)[^<]+/g) ?? []
  const kaputt = []
  for (const seite of eigene.slice(1)) {
    const a = await s.goto(U + seite)
    if (!a.ok()) kaputt.push(seite)
    await pruefeBreite(seite)
  }
  ok(eigene.length === 5 && !kaputt.length, 'Ratgeber und eigene Sitemap', kaputt.join(', '))
  ok(!breit.length, 'Passt auf ein schmales Handy (360 px)', breit.join(', '))
  ok(!meldungen.length, 'Keine Fehler im Browser', meldungen.join(' | '))
  await kontext.close()
}
