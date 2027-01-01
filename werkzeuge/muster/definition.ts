// Muster zum Kopieren. Zeigt jede Feldart einmal. Bleibt immer "entwurf" und kommt nie online.
import type { Definition } from '../../baukasten/typen'
import { GUELTIG_STUNDEN, fmtEur, pfad, preis, runde } from '../../baukasten/format'

const KERN = { slug: 'muster', preisCent: 390 }
export const PFAD = pfad(KERN)
export const PREIS_TEXT = preis(KERN)

export interface MusterDaten {
  firmaName: string
  firmaOrt: string
  kundeName: string
  nummer: string
  datum: string
  art: string
  bemerkung: string
  geprueft: boolean
  mwst: number
  posten: { id: string; text: string; menge: number; preis: number }[]
}

export function rechne(d: MusterDaten) {
  const netto = d.posten.reduce((s, p) => s + p.menge * p.preis, 0)
  const mwst = netto * d.mwst / 100
  return { netto: runde(netto), mwst: runde(mwst), brutto: runde(netto + mwst) }
}

export const definition: Definition<MusterDaten> = {
  ...KERN,
  status: 'entwurf',
  produktname: 'Musterbeleg als PDF',
  kurzname: 'Muster-Generator',
  dateiname: 'Muster',
  nummer: { feld: 'nummer', praefix: 'MU' },
  datumHeute: 'datum',
  suche: {
    titel: 'Muster Generator | flow-gen.ai',
    beschreibung: `Muster zum Kopieren für neue Werkzeuge. PDF ${PREIS_TEXT}.`,
    stichworte: 'Muster',
    kurztitel: 'Muster Generator',
    teilen: 'Muster für neue Werkzeuge.',
    schema: 'Muster für neue Werkzeuge',
  },
  kopf: {
    symbol: '✎',
    zeile: 'Muster · Nur in der Vorschau',
    titel: ['Muster', 'Generator'],
    text: 'So sieht ein neues Werkzeug aus dem Baukasten aus. Die Texte, Felder und das PDF sind Platzhalter.',
    merkmale: ['Kein Abo', 'Sofort-Download', `${PREIS_TEXT} Einmalkauf`],
  },
  kauf: {
    titel: ['Muster als', 'PDF exportieren'],
    text: `Einmalig ${PREIS_TEXT}, kein Abo.`,
    punkte: ['DIN A4, sofort versendbar', `${GUELTIG_STUNDEN} Stunden lang herunterladbar und korrigierbar`],
  },
  texte: { kasten: 'Summe', fertig: 'Muster ist fertig', neu: 'Neues Muster beginnen' },
  startwerte: {
    firmaName: '', firmaOrt: '', kundeName: '', nummer: '', datum: '',
    art: 'Reparatur', bemerkung: '', geprueft: false, mwst: 19,
    posten: [{ id: '1', text: 'Beispielposten', menge: 2, preis: 10 }],
  },
  beiNeu: { kundeName: '', bemerkung: '', geprueft: false, posten: [] },
  abschnitte: [
    {
      titel: 'Ihr Betrieb', spalten: 2, felder: [
        { feld: 'firmaName', label: 'Firmenname', platzhalter: 'Muster GmbH' },
        { feld: 'firmaOrt', label: 'PLZ & Ort', platzhalter: '10115 Berlin' },
      ],
    },
    {
      titel: 'Auftrag', spalten: 3, felder: [
        { feld: 'kundeName', label: 'Kunde', platzhalter: 'Max Mustermann' },
        { feld: 'datum', label: 'Datum', typ: 'datum' },
        { feld: 'art', label: 'Art der Arbeit', typ: 'auswahl', optionen: ['Reparatur', 'Wartung', 'Neubau'] },
        { feld: 'bemerkung', label: 'Bemerkung', typ: 'langtext', platzhalter: 'Was wurde gemacht?' },
        { feld: 'geprueft', label: 'Arbeit geprüft', typ: 'haken', breit: true },
      ],
    },
    {
      titel: 'Posten', liste: 'posten', hinzufuegen: 'Posten hinzufügen',
      neueZeile: { text: '', menge: 1, preis: 0 },
      spalten: [
        { feld: 'text', titel: 'Bezeichnung', breite: '1fr', platzhalter: 'Bezeichnung...' },
        { feld: 'menge', titel: 'Menge', typ: 'zahl', breite: '80px' },
        { feld: 'preis', titel: 'Preis', typ: 'zahl', breite: '90px', schritt: 0.01 },
      ],
    },
    { titel: 'Steuer', spalten: 4, felder: [{ feld: 'mwst', label: 'MwSt. (%)', typ: 'zahl' }] },
  ],
  kalkulation: d => {
    const e = rechne(d)
    return { zeilen: [['Netto', fmtEur(e.netto)], [`MwSt. ${d.mwst}%`, fmtEur(e.mwst)]], gesamt: ['Gesamt', fmtEur(e.brutto)] }
  },
}
