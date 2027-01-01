import { Beleg } from '../../baukasten/pdf'
import { fmtEur, fmtZahl, runde } from '../../baukasten/format'
import {
  PFAD, calcErgebnis, geraeteZeilen, materialZeilen, stunden, summeStunden, zeitZeilen, type RegieDaten,
} from './definition'

const datum = (iso: string) => iso.split('-').reverse().join('.')

/** Erzeugt das PDF. Läuft nur auf dem Server: für die Vorschau, oder nachdem die Zahlung geprüft wurde. */
export function erstellePdf(d: RegieDaten, vorschau?: boolean): ArrayBuffer {
  const e = calcErgebnis(d)
  const mitPreisen = d.preiseZeigen
  const material = materialZeilen(d)
  const geraete = geraeteZeilen(d)
  const zeiten = zeitZeilen(d)
  const aufschlagZeigen = !d.aufschlagAusblenden && d.materialAufschlag !== 0

  const b = new Beleg({
    firma: d.firmaName, anschrift: [d.firmaStrasse, d.firmaPlzOrt, d.firmaTel],
    titel: 'Regiezettel', nummer: d.auftragNr, datum: d.datum,
  }).adressen(
    { titel: 'Auftraggeber', zeilen: [d.kundeName, d.kundeStrasse, d.kundePlzOrt] },
    { titel: 'Baustelle', zeilen: [d.baustelle || d.kundeStrasse, ...(d.baustelle ? [] : [d.kundePlzOrt])] },
  )

  const auftrag: [string, string][] = [
    ...(d.beauftragtVon ? [['Beauftragt von', d.beauftragtVon] as [string, string]] : []),
    ...(d.beauftragtAm ? [['Beauftragt am', datum(d.beauftragtAm)] as [string, string]] : []),
  ]
  if (auftrag.length) b.werte('Auftrag', auftrag)

  b.text('Ausgeführte Arbeiten', d.taetigkeit)
  b.tabelle('Arbeitszeiten', [
    { titel: 'Name' },
    { titel: 'Beginn', breite: 22, rechts: true },
    { titel: 'Ende', breite: 22, rechts: true },
    { titel: 'Pause', breite: 24, rechts: true },
    { titel: 'Stunden', breite: 24, rechts: true, fett: true },
  ], zeiten.length ? [
    ...zeiten.map(z => [z.name, z.beginn, z.ende, z.pause ? `${fmtZahl(z.pause)} Min.` : '', `${fmtZahl(runde(stunden(z)))} h`]),
    ['Summe', '', '', '', `${fmtZahl(runde(summeStunden(d)))} h`],
  ] : [])

  if (d.fahrtzeit || d.fahrtkmEinfach) {
    b.werte('Fahrt', [
      ...(d.fahrtzeit ? [['Fahrtzeit gesamt', `${fmtZahl(d.fahrtzeit)} Min.`] as [string, string]] : []),
      ...(d.fahrtkmEinfach ? [['Fahrtstrecke (einfach)', `${fmtZahl(d.fahrtkmEinfach)} km`] as [string, string]] : []),
    ])
  }

  for (const [titel, zeilen] of [['Material', material], ['Geräte', geraete]] as const) {
    b.tabelle(titel, [
      { titel: 'Bezeichnung' },
      { titel: 'Menge', breite: 18, rechts: true },
      { titel: 'Einheit', breite: 18 },
      ...(mitPreisen ? [
        { titel: 'EP netto', breite: 25, rechts: true },
        { titel: 'GP netto', breite: 28, rechts: true, fett: true },
      ] : []),
    ], zeilen.map(p => [p.beschreibung, fmtZahl(p.menge), p.einheit, ...(mitPreisen ? [fmtEur(p.einzelpreis), fmtEur(p.gesamtpreis)] : [])]))
  }

  if (mitPreisen) {
    b.summen([
      [`Arbeitslohn inkl. Fahrtzeit (${fmtEur(d.stundenlohn)}/h)`, fmtEur(e.arbeitslohn)],
      ...(d.fahrtkmEinfach ? [[`Fahrtkosten hin und zurück (${fmtEur(d.kmPauschale)}/km)`, fmtEur(e.fahrtkostenNetto)] as [string, string]] : []),
      ...(material.length ? [[aufschlagZeigen ? `Material inkl. ${fmtZahl(d.materialAufschlag)} % Aufschlag` : 'Material', fmtEur(e.materialMitAuf)] as [string, string]] : []),
      ...(geraete.length ? [['Geräte', fmtEur(e.geraeteNetto)] as [string, string]] : []),
      ['Nettobetrag', fmtEur(e.netto)],
      [`MwSt. ${fmtZahl(d.mwst)} %`, fmtEur(e.mwstBetrag)],
    ], ['Gesamtbetrag', fmtEur(e.brutto)])
    if (d.unterschriftKunde) b.text('Zur Unterschrift', 'Die Unterschrift bestätigt die Arbeiten, Zeiten, Material und Geräte, nicht die Preise.')
  }

  // Unter der Linie: Datum und Name in Druckschrift. Was fehlt, steht als Aufforderung zum Ausfüllen da.
  const zeile = (am: string, name: string, rolle: string, signiert: string) =>
    signiert
      ? [am && datum(am), name, rolle].filter(Boolean).join('  ·  ')
      : `Datum, ${name ? '' : 'Name und '}Unterschrift ${rolle}${name ? `: ${name}` : ''}`
  const monteur = d.unterschriftMonteurName.trim() || zeiten[0]?.name.trim() || ''
  return b
    .unterschriften(
      zeile(d.unterschriftMonteurAm, monteur, 'Monteur', d.unterschriftMonteur),
      zeile(d.unterschriftKundeAm, d.unterschriftName.trim(), 'Auftraggeber', d.unterschriftKunde),
      [d.unterschriftMonteur || undefined, d.unterschriftKunde || undefined])
    .fertig(PFAD, undefined, vorschau)
}
