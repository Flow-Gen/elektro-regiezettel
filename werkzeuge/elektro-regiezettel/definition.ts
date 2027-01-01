// Formular, Texte und Berechnung. Gemeinsam genutzt von Seite und Server.
import type { Definition } from '../../baukasten/typen'
import { GUELTIG_STUNDEN, fmtEur, pfad, preis, runde } from '../../baukasten/format'

const KERN = { slug: 'elektro-regiezettel', preisCent: 390 }
export const PFAD = pfad(KERN)
export const PREIS_TEXT = preis(KERN)

export interface Position {
  id: string
  beschreibung: string
  menge: number
  einheit: string
  einzelpreis: number
}

export interface RegieDaten {
  firmaName: string
  firmaStrasse: string
  firmaPlzOrt: string
  firmaTel: string
  kundeName: string
  kundeStrasse: string
  kundePlzOrt: string
  auftragNr: string
  datum: string
  /** Ausgeführte Arbeiten, mehrzeilig. */
  taetigkeit: string
  fahrtzeit: number
  fahrtkmEinfach: number
  arbeitsstunden: number
  stundenlohn: number
  kmPauschale: number
  materialAufschlag: number
  /** Aufschlag im PDF nicht nennen, sondern in die Einzelpreise einrechnen. */
  aufschlagAusblenden: boolean
  mwst: number
  positionen: Position[]
}

/** Materialpreise, wie sie im PDF stehen. Ausgeblendeter Aufschlag steckt schon im Einzelpreis. */
export function materialZeilen(d: RegieDaten) {
  const faktor = 1 + d.materialAufschlag / 100
  return d.positionen.map(p => {
    const ep = d.aufschlagAusblenden ? runde(p.einzelpreis * faktor) : p.einzelpreis
    const gp = p.menge * ep
    return { ...p, einzelpreis: ep, gesamtpreis: d.aufschlagAusblenden ? runde(gp) : gp }
  })
}

export function calcErgebnis(d: RegieDaten) {
  const fahrtkostenNetto = d.fahrtkmEinfach * 2 * d.kmPauschale
  const fahrtzeit_h      = d.fahrtzeit / 60
  const arbeitslohn      = (d.arbeitsstunden + fahrtzeit_h) * d.stundenlohn
  const materialNetto    = d.positionen.reduce((s, p) => s + p.menge * p.einzelpreis, 0)
  // Ausgeblendet: aus den gerundeten Zeilen summieren, damit der Kunde die Summe nachrechnen kann
  const materialMitAuf   = d.aufschlagAusblenden
    ? materialZeilen(d).reduce((s, p) => s + p.gesamtpreis, 0)
    : materialNetto * (1 + d.materialAufschlag / 100)
  const netto            = arbeitslohn + fahrtkostenNetto + materialMitAuf
  const mwstBetrag       = netto * (d.mwst / 100)
  const brutto           = netto + mwstBetrag
  return {
    fahrtkostenNetto: runde(fahrtkostenNetto),
    arbeitslohn:      runde(arbeitslohn),
    materialNetto:    runde(materialNetto),
    materialMitAuf:   runde(materialMitAuf),
    netto:            runde(netto),
    mwstBetrag:       runde(mwstBetrag),
    brutto:           runde(brutto),
  }
}

export const definition: Definition<RegieDaten> = {
  ...KERN,
  status: 'live',
  produktname: 'Elektro-Regiezettel als PDF',
  kurzname: 'Regiezettel-Generator',
  dateiname: 'Regiezettel',
  nummer: { feld: 'auftragNr', praefix: 'RG' },
  datumHeute: 'datum',
  // So hießen die Zwischenspeicher schon vor dem Baukasten. Ändern würde offene Käufe abreißen lassen.
  speicher: 'rz',
  suche: {
    titel: 'Elektro Regiezettel Generator – Regie\u00adarbeiten korrekt abrechnen | flow-gen.ai',
    beschreibung: `Regiezettel für Elektriker in 60 Sekunden erstellen. Fahrtzeit, Stundenlohn, Material-Aufschlag und MwSt automatisch berechnet. Druckfertig als PDF – ${PREIS_TEXT}.`,
    stichworte: 'Elektro Regiezettel, Regiearbeiten abrechnen, Elektriker Stundenzettel, Regie Rechner, Elektro Auftragszettel',
    kurztitel: 'Elektro Regiezettel Generator',
    teilen: 'Regiearbeiten in 60 Sekunden korrekt abrechnen. Direkt als PDF.',
    schema: 'Regiezettel für Elektriker automatisch berechnen und als PDF exportieren',
  },
  kopf: {
    symbol: '⚡',
    zeile: '⚡ Elektro · Handwerk · Abrechnung',
    titel: ['Regiezettel', 'Generator'],
    text: 'Fahrtzeit, Stundenlohn, Material-Aufschlag und MwSt automatisch kalkuliert. Einmal eingeben — druckfertiges PDF in Sekunden.',
    merkmale: ['Kein Abo', 'Sofort-Download', 'DIN A4 PDF', `${PREIS_TEXT} Einmalkauf`],
  },
  kauf: {
    titel: ['Regiezettel als', 'PDF exportieren'],
    text: `Dein Regiezettel ist fertig berechnet. Für den druckfertigen PDF-Export einmalig ${PREIS_TEXT} — kein Abo, keine versteckten Kosten.`,
    punkte: [
      'DIN A4, druckoptimiert, sofort versendbar',
      'Alle Positionen, MwSt-Ausweis, Ihre Firmendaten',
      'Mit Arbeitsbeschreibung und Feldern für die Unterschriften',
      `1 Regiezettel, ${GUELTIG_STUNDEN} Stunden lang herunterladbar und korrigierbar`,
      'Auftragsnummer & Datum automatisch eingetragen',
    ],
  },
  texte: {
    kasten: 'Kalkulation',
    fertig: 'Kalkulation ist fertig',
    neu: 'Neuen Regiezettel beginnen',
  },
  startwerte: {
    firmaName: '', firmaStrasse: '', firmaPlzOrt: '', firmaTel: '',
    kundeName: '', kundeStrasse: '', kundePlzOrt: '',
    auftragNr: '',
    datum: '',
    taetigkeit: '',
    fahrtzeit: 30, fahrtkmEinfach: 15, arbeitsstunden: 4,
    stundenlohn: 95, kmPauschale: 0.40, materialAufschlag: 15, aufschlagAusblenden: false, mwst: 19,
    positionen: [
      { id: '1', beschreibung: 'NYM-J 3x1,5mm² Mantelleitung', menge: 20, einheit: 'm', einzelpreis: 1.20 },
      { id: '2', beschreibung: 'Unterputz-Steckdose mit Rahmen', menge: 3, einheit: 'Stk', einzelpreis: 8.50 },
    ]
  },
  // Betrieb und Sätze behalten, nur Auftrag und Kunde leeren
  beiNeu: { kundeName: '', kundeStrasse: '', kundePlzOrt: '', taetigkeit: '', positionen: [] },
  abschnitte: [
    {
      titel: 'Ihr Betrieb', spalten: 2, felder: [
        { feld: 'firmaName', label: 'Firmenname', platzhalter: 'Elektro Muster GmbH' },
        { feld: 'firmaTel', label: 'Telefon', platzhalter: '+49 30 123456' },
        { feld: 'firmaStrasse', label: 'Straße & Nr.', platzhalter: 'Musterstraße 12' },
        { feld: 'firmaPlzOrt', label: 'PLZ & Ort', platzhalter: '10115 Berlin' },
      ],
    },
    {
      titel: 'Auftraggeber', spalten: 2, felder: [
        { feld: 'kundeName', label: 'Name / Firma', platzhalter: 'Max Mustermann' },
        { feld: 'datum', label: 'Auftragsdatum', typ: 'datum' },
        { feld: 'kundeStrasse', label: 'Straße & Nr.', platzhalter: 'Kundenstraße 5' },
        { feld: 'kundePlzOrt', label: 'PLZ & Ort', platzhalter: '12345 Musterstadt' },
      ],
    },
    {
      titel: 'Ausgeführte Arbeiten', spalten: 1, felder: [
        {
          feld: 'taetigkeit', label: 'Was wurde gemacht?', typ: 'langtext',
          platzhalter: 'Zuleitung Kochfeld neu verlegt, 5 x 2,5 mm², ca. 9 m. Altleitung stillgelegt.',
        },
      ],
    },
    {
      titel: 'Arbeitszeit & Fahrt', spalten: 3, felder: [
        { feld: 'arbeitsstunden', label: 'Arbeitsstunden (h)', typ: 'zahl', schritt: 0.5 },
        { feld: 'fahrtzeit', label: 'Fahrtzeit (Min.)', typ: 'zahl', schritt: 5 },
        { feld: 'fahrtkmEinfach', label: 'Fahrtstrecke einfach (km)', typ: 'zahl' },
      ],
    },
    {
      titel: 'Kalkulationssätze', spalten: 4, felder: [
        { feld: 'stundenlohn', label: 'Stundenlohn (€/h)', typ: 'zahl', schritt: 5 },
        { feld: 'kmPauschale', label: 'km-Pauschale (€)', typ: 'zahl', schritt: 0.05 },
        { feld: 'materialAufschlag', label: 'Material-Aufschlag (%)', typ: 'zahl' },
        { feld: 'mwst', label: 'MwSt. (%)', typ: 'zahl' },
        {
          feld: 'aufschlagAusblenden', label: 'Material-Aufschlag im PDF nicht zeigen', typ: 'haken',
          hinweis: 'Er wird dann in die Einzelpreise eingerechnet. Nicht verwenden, wenn Abrechnung zum Einkaufspreis vereinbart ist.',
        },
      ],
    },
    {
      titel: 'Material & Lieferungen', liste: 'positionen', hinzufuegen: 'Position hinzufügen',
      neueZeile: { beschreibung: '', menge: 1, einheit: 'Stk', einzelpreis: 0 },
      spalten: [
        { feld: 'beschreibung', titel: 'Bezeichnung', breite: '1fr', platzhalter: 'Materialbezeichnung...' },
        { feld: 'menge', titel: 'Menge', typ: 'zahl', breite: '80px' },
        { feld: 'einheit', titel: 'Einh.', breite: '80px' },
        { feld: 'einzelpreis', titel: 'EP netto', typ: 'zahl', breite: '90px', schritt: 0.01 },
      ],
    },
  ],
  kalkulation: d => {
    const e = calcErgebnis(d)
    return {
      zeilen: [
        ['Arbeitslohn', fmtEur(e.arbeitslohn)],
        ['Fahrtkosten', fmtEur(e.fahrtkostenNetto)],
        ['Material (netto)', fmtEur(e.materialNetto)],
        [`Material +${d.materialAufschlag}%`, fmtEur(e.materialMitAuf)],
        ['Nettobetrag', fmtEur(e.netto)],
        [`MwSt. ${d.mwst}%`, fmtEur(e.mwstBetrag)],
      ],
      gesamt: ['Gesamt brutto', fmtEur(e.brutto)],
    }
  },
}
