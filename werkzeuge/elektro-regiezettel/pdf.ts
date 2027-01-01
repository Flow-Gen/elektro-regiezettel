import { Beleg } from '../../baukasten/pdf'
import { fmtEur, fmtZahl } from '../../baukasten/format'
import { PFAD, calcErgebnis, materialZeilen, type RegieDaten } from './definition'

/** Erzeugt das PDF. Läuft nur auf dem Server, nachdem die Zahlung geprüft wurde. */
export function erstellePdf(d: RegieDaten, vorschau?: boolean): ArrayBuffer {
  const e = calcErgebnis(d)
  const material = materialZeilen(d)
  const aufschlagZeigen = !d.aufschlagAusblenden && d.materialAufschlag !== 0
  return new Beleg({
    firma: d.firmaName, anschrift: [d.firmaStrasse, d.firmaPlzOrt, d.firmaTel],
    titel: 'Regiezettel', nummer: d.auftragNr, datum: d.datum,
  })
    .adressen(
      { titel: 'Auftraggeber', zeilen: [d.kundeName, d.kundeStrasse, d.kundePlzOrt] },
      { titel: 'Ausführendes Unternehmen', zeilen: [d.firmaName] },
    )
    .text('Ausgeführte Arbeiten', d.taetigkeit)
    .werte('Arbeitszeit & Fahrt', [
      ['Arbeitsstunden', `${fmtZahl(d.arbeitsstunden)} h`],
      ['Fahrtzeit', `${fmtZahl(d.fahrtzeit)} Min.`],
      ['Fahrtstrecke (einfach)', `${fmtZahl(d.fahrtkmEinfach)} km`],
      ['Stundenlohn (netto)', `${fmtEur(d.stundenlohn)}/h`],
      ['km-Pauschale', `${fmtEur(d.kmPauschale)}/km`],
    ])
    .tabelle('Material & Lieferungen', [
      { titel: 'Bezeichnung' },
      { titel: 'Menge', breite: 18, rechts: true },
      { titel: 'Einheit', breite: 18 },
      { titel: 'EP netto', breite: 25, rechts: true },
      { titel: 'GP netto', breite: 28, rechts: true, fett: true },
    ], material.map(p => [p.beschreibung, fmtZahl(p.menge), p.einheit, fmtEur(p.einzelpreis), fmtEur(p.gesamtpreis)]))
    .summen([
      ['Arbeitslohn inkl. Fahrtzeit', fmtEur(e.arbeitslohn)],
      ['Fahrtkosten (Hin- und Rückweg)', fmtEur(e.fahrtkostenNetto)],
      ...(material.length ? [[aufschlagZeigen ? `Material inkl. ${fmtZahl(d.materialAufschlag)} % Aufschlag` : 'Material', fmtEur(e.materialMitAuf)] as [string, string]] : []),
      ['Nettobetrag', fmtEur(e.netto)],
      [`MwSt. ${fmtZahl(d.mwst)} %`, fmtEur(e.mwstBetrag)],
    ], ['Gesamtbetrag', fmtEur(e.brutto)])
    .unterschriften('Datum, Unterschrift Monteur', 'Datum, Name und Unterschrift Auftraggeber')
    .fertig(PFAD, undefined, vorschau)
}
