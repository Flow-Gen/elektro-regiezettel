import { Beleg } from '../../baukasten/pdf'
import { fmtEur, fmtZahl } from '../../baukasten/format'
import { PFAD, rechne, type MusterDaten } from './definition'

export function erstellePdf(d: MusterDaten, vorschau?: boolean): ArrayBuffer {
  const e = rechne(d)
  return new Beleg({ firma: d.firmaName, anschrift: [d.firmaOrt], titel: 'Muster', nummer: d.nummer, datum: d.datum })
    .adressen({ titel: 'Kunde', zeilen: [d.kundeName] }, { titel: 'Betrieb', zeilen: [d.firmaName, d.firmaOrt] })
    .werte('Auftrag', [['Art der Arbeit', d.art], ['Geprüft', d.geprueft ? 'ja' : 'nein']])
    .text('Bemerkung', d.bemerkung)
    .tabelle('Posten', [
      { titel: 'Bezeichnung' },
      { titel: 'Menge', breite: 20, rechts: true },
      { titel: 'Preis', breite: 28, rechts: true },
    ], d.posten.map(p => [p.text, fmtZahl(p.menge), fmtEur(p.preis)]))
    .summen([['Netto', fmtEur(e.netto)], [`MwSt. ${d.mwst}%`, fmtEur(e.mwst)]], ['Gesamt', fmtEur(e.brutto)])
    .unterschriften('Datum, Unterschrift Betrieb', 'Datum, Unterschrift Kunde')
    .fertig(PFAD, undefined, vorschau)
}
