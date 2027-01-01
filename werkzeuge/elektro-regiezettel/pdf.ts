import { Beleg } from '../../baukasten/pdf'
import { fmtEur } from '../../baukasten/format'
import { PFAD, calcErgebnis, type RegieDaten } from './definition'

/** Erzeugt das PDF. Läuft nur auf dem Server, nachdem die Zahlung geprüft wurde. */
export function erstellePdf(d: RegieDaten): ArrayBuffer {
  const e = calcErgebnis(d)
  return new Beleg({
    firma: d.firmaName, anschrift: [d.firmaStrasse, d.firmaPlzOrt, d.firmaTel],
    titel: 'Regiezettel', nummer: d.auftragNr, datum: d.datum,
  })
    .adressen(
      { titel: 'Auftraggeber', zeilen: [d.kundeName, d.kundeStrasse, d.kundePlzOrt] },
      { titel: 'Ausführendes Unternehmen', zeilen: [d.firmaName] },
    )
    .werte('Arbeitszeit & Fahrt', [
      ['Arbeitsstunden', `${d.arbeitsstunden} h`],
      ['Fahrtzeit', `${d.fahrtzeit} Min.`],
      ['Fahrtstrecke (einfach)', `${d.fahrtkmEinfach} km`],
      ['Stundenlohn (netto)', `${d.stundenlohn.toFixed(2)} €/h`],
      ['km-Pauschale', `${d.kmPauschale.toFixed(2)} €/km`],
    ])
    .tabelle('Material & Lieferungen', [
      { titel: 'Bezeichnung' },
      { titel: 'Menge', breite: 18, rechts: true },
      { titel: 'Einheit', breite: 18 },
      { titel: 'EP netto', breite: 25, rechts: true },
      { titel: 'GP netto', breite: 28, rechts: true, fett: true },
    ], d.positionen.map(p => [p.beschreibung, String(p.menge), p.einheit, fmtEur(p.einzelpreis), fmtEur(p.menge * p.einzelpreis)]))
    .summen([
      ['Arbeitslohn (netto)', fmtEur(e.arbeitslohn)],
      ['Fahrtkosten (netto)', fmtEur(e.fahrtkostenNetto)],
      [`Material inkl. ${d.materialAufschlag}% Aufschlag`, fmtEur(e.materialMitAuf)],
      ['Nettobetrag', fmtEur(e.netto)],
      [`MwSt. ${d.mwst}%`, fmtEur(e.mwstBetrag)],
    ], ['Rechnungsbetrag', fmtEur(e.brutto)])
    .fertig(PFAD)
}
