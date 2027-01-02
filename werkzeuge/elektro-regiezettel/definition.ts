// Formular, Texte und Berechnung. Gemeinsam genutzt von Seite und Server.
import type { Definition } from '../../baukasten/typen'
import { GUELTIG_STUNDEN, fmtEur, fmtZahl, pfad, preis, runde } from '../../baukasten/format'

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

export interface Zeit {
  id: string
  name: string
  /** "07:30" */
  beginn: string
  ende: string
  /** Minuten */
  pause: number
}

export interface RegieDaten {
  firmaName: string
  firmaStrasse: string
  firmaPlzOrt: string
  firmaTel: string
  kundeName: string
  kundeStrasse: string
  kundePlzOrt: string
  /** Leer: wie Anschrift des Auftraggebers */
  baustelle: string
  beauftragtVon: string
  beauftragtAm: string
  auftragNr: string
  datum: string
  /** Ausgeführte Arbeiten, mehrzeilig. */
  taetigkeit: string
  zeiten: Zeit[]
  fahrtzeit: number
  fahrtkmEinfach: number
  positionen: Position[]
  geraete: Position[]
  /** Aus: der Zettel geht ohne Preise an den Kunden (Standard) */
  preiseZeigen: boolean
  stundenlohn: number
  kmPauschale: number
  materialAufschlag: number
  /** Aufschlag im PDF nicht nennen, sondern in die Einzelpreise einrechnen. */
  aufschlagAusblenden: boolean
  mwst: number
  unterschriftName: string
  unterschriftKunde: string
  unterschriftMonteur: string
  unterschriftMonteurName: string
  /** Tag der Unterschrift, wird beim Unterschreiben gesetzt */
  unterschriftKundeAm: string
  unterschriftMonteurAm: string
}

/** Arbeitsstunden einer Person. Ende vor Beginn heißt: über Mitternacht. */
export function stunden(z: Zeit) {
  const minuten = (t: string) => {
    const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(t)
    return m ? Number(m[1]) * 60 + Number(m[2]) : null
  }
  const von = minuten(z.beginn), bis = minuten(z.ende)
  if (von === null || bis === null) return 0
  return Math.max(0, (bis - von + (bis < von ? 1440 : 0) - Math.max(0, z.pause)) / 60)
}

/** Leere Zeilen kommen nicht ins PDF */
export const zeitZeilen = (d: RegieDaten) => d.zeiten.filter(z => z.name.trim() || z.beginn || z.ende)
export const gefuellt = (p: Position[]) => p.filter(x => x.beschreibung.trim())
export const summeStunden = (d: RegieDaten) => d.zeiten.reduce((s, z) => s + stunden(z), 0)

const mitGesamt = (p: Position) => ({ ...p, gesamtpreis: p.menge * p.einzelpreis })
export const geraeteZeilen = (d: RegieDaten) => gefuellt(d.geraete).map(mitGesamt)

/** Materialpreise, wie sie im PDF stehen. Ausgeblendeter Aufschlag steckt schon im Einzelpreis. */
export function materialZeilen(d: RegieDaten) {
  const faktor = 1 + d.materialAufschlag / 100
  return gefuellt(d.positionen).map(p => {
    const ep = d.aufschlagAusblenden ? runde(p.einzelpreis * faktor) : p.einzelpreis
    const gp = p.menge * ep
    return { ...p, einzelpreis: ep, gesamtpreis: d.aufschlagAusblenden ? runde(gp) : gp }
  })
}

export function calcErgebnis(d: RegieDaten) {
  const fahrtkostenNetto = d.fahrtkmEinfach * 2 * d.kmPauschale
  const arbeitslohn      = (summeStunden(d) + d.fahrtzeit / 60) * d.stundenlohn
  const materialNetto    = gefuellt(d.positionen).reduce((s, p) => s + p.menge * p.einzelpreis, 0)
  // Ausgeblendet: aus den gerundeten Zeilen summieren, damit der Kunde die Summe nachrechnen kann
  const materialMitAuf   = d.aufschlagAusblenden
    ? materialZeilen(d).reduce((s, p) => s + p.gesamtpreis, 0)
    : materialNetto * (1 + d.materialAufschlag / 100)
  const geraeteNetto     = geraeteZeilen(d).reduce((s, p) => s + p.gesamtpreis, 0)
  const netto            = arbeitslohn + fahrtkostenNetto + materialMitAuf + geraeteNetto
  const mwstBetrag       = netto * (d.mwst / 100)
  return {
    fahrtkostenNetto: runde(fahrtkostenNetto),
    arbeitslohn:      runde(arbeitslohn),
    materialNetto:    runde(materialNetto),
    materialMitAuf:   runde(materialMitAuf),
    geraeteNetto:     runde(geraeteNetto),
    netto:            runde(netto),
    mwstBetrag:       runde(mwstBetrag),
    brutto:           runde(netto + mwstBetrag),
  }
}

const positionsSpalten = (platzhalter: string) => [
  { feld: 'beschreibung', titel: 'Bezeichnung', breite: '1fr', platzhalter },
  { feld: 'menge', titel: 'Menge', typ: 'zahl' as const, breite: '70px' },
  { feld: 'einheit', titel: 'Einh.', breite: '60px' },
  { feld: 'einzelpreis', titel: 'EP netto', typ: 'zahl' as const, breite: '80px', schritt: 0.01, nurWenn: 'preiseZeigen' },
]

const leereZeit = { id: '1', name: '', beginn: '', ende: '', pause: 0 }

export const definition: Definition<RegieDaten> = {
  ...KERN,
  status: 'live',
  produktname: 'Elektro-Regiezettel als PDF',
  kurzname: 'Regiezettel-Generator',
  dateiname: 'Regiezettel',
  nummer: { feld: 'auftragNr', praefix: 'RG' },
  datumHeute: 'datum',
  sperre: 'unterschriftKunde',
  // So hießen die Zwischenspeicher schon vor dem Baukasten. Ändern würde offene Käufe abreißen lassen.
  speicher: 'rz',
  suche: {
    titel: 'Elektro Regiezettel am Handy ausfüllen und unterschreiben | flow-gen.ai',
    beschreibung: `Regiezettel für Elektriker: Zeiten, Arbeiten und Material am Handy eintragen, Kunde unterschreibt auf dem Bildschirm. PDF für ${PREIS_TEXT}, Preise nur auf Wunsch.`,
    stichworte: 'Elektro Regiezettel, Regiezettel Vorlage, Regiearbeiten abrechnen, Elektriker Stundenzettel, Stundenlohnzettel',
    kurztitel: 'Elektro Regiezettel Generator',
    teilen: 'Regiezettel am Handy ausfüllen, unterschreiben lassen und als PDF sichern.',
    schema: 'Regiezettel für Elektriker am Handy ausfüllen, unterschreiben lassen und als PDF exportieren',
  },
  kopf: {
    symbol: '⚡',
    zeile: '⚡ Elektro · Handwerk · Regiearbeiten',
    titel: ['Regiezettel', 'Generator'],
    text: 'Zeiten, Arbeiten und Material auf der Baustelle eintragen und den Kunden direkt am Handy unterschreiben lassen. Preise kommen nur dazu, wenn du willst.',
    merkmale: ['Kein Abo', 'Unterschrift am Handy', 'DIN A4 PDF', `${PREIS_TEXT} Einmalkauf`],
  },
  kauf: {
    titel: ['Regiezettel als', 'PDF exportieren'],
    text: `Für den fertigen PDF-Export einmalig ${PREIS_TEXT} — kein Abo, keine versteckten Kosten.`,
    punkte: [
      'DIN A4 ohne Wasserzeichen',
      'Zeiten je Person, Material, Geräte und Unterschrift',
      'Mit oder ohne Preise',
      `1 Regiezettel, ${GUELTIG_STUNDEN} Stunden lang herunterladbar und korrigierbar`,
    ],
  },
  texte: {
    kasten: 'Zusammenfassung',
    fertig: 'Dein Regiezettel',
    neu: 'Neuen Regiezettel beginnen',
  },
  startwerte: {
    firmaName: '', firmaStrasse: '', firmaPlzOrt: '', firmaTel: '',
    kundeName: '', kundeStrasse: '', kundePlzOrt: '',
    baustelle: '', beauftragtVon: '', beauftragtAm: '',
    auftragNr: '',
    datum: '',
    taetigkeit: '',
    zeiten: [leereZeit], fahrtzeit: 0, fahrtkmEinfach: 0,
    positionen: [], geraete: [],
    preiseZeigen: false,
    stundenlohn: 95, kmPauschale: 0.40, materialAufschlag: 15, aufschlagAusblenden: false, mwst: 19,
    unterschriftName: '', unterschriftKunde: '', unterschriftMonteur: '',
    unterschriftMonteurName: '', unterschriftKundeAm: '', unterschriftMonteurAm: '',
  },
  // Betrieb und Sätze behalten, nur Auftrag und Kunde leeren
  beiNeu: {
    kundeName: '', kundeStrasse: '', kundePlzOrt: '', baustelle: '', beauftragtVon: '', beauftragtAm: '', taetigkeit: '',
    zeiten: [leereZeit], fahrtzeit: 0, fahrtkmEinfach: 0, positionen: [], geraete: [],
    unterschriftName: '', unterschriftKunde: '', unterschriftMonteur: '', unterschriftKundeAm: '', unterschriftMonteurAm: '',
  },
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
      titel: 'Auftraggeber & Baustelle', spalten: 2, gesperrt: true, felder: [
        { feld: 'kundeName', label: 'Name / Firma', platzhalter: 'Max Mustermann' },
        { feld: 'datum', label: 'Datum der Arbeit', typ: 'datum' },
        { feld: 'kundeStrasse', label: 'Straße & Nr.', platzhalter: 'Kundenstraße 5' },
        { feld: 'kundePlzOrt', label: 'PLZ & Ort', platzhalter: '12345 Musterstadt' },
        { feld: 'baustelle', label: 'Baustelle (falls woanders)', platzhalter: 'Musterweg 4, 2. OG links', breit: true },
        { feld: 'beauftragtVon', label: 'Beauftragt von', platzhalter: 'Frau Beispiel, Bauherrin' },
        { feld: 'beauftragtAm', label: 'Beauftragt am', typ: 'datum' },
      ],
    },
    {
      titel: 'Ausgeführte Arbeiten', spalten: 1, gesperrt: true, felder: [
        {
          feld: 'taetigkeit', label: 'Was wurde gemacht?', typ: 'langtext',
          platzhalter: 'Zuleitung Kochfeld neu verlegt, 5 x 2,5 mm², ca. 9 m. Altleitung stillgelegt.',
        },
      ],
    },
    {
      titel: 'Arbeitszeiten', liste: 'zeiten', gesperrt: true, hinzufuegen: 'Person hinzufügen',
      neueZeile: { name: '', beginn: '', ende: '', pause: 0 },
      spalten: [
        { feld: 'name', titel: 'Name', breite: '1fr', platzhalter: 'A. Muster (Geselle)' },
        { feld: 'beginn', titel: 'Beginn', typ: 'zeit', breite: '100px' },
        { feld: 'ende', titel: 'Ende', typ: 'zeit', breite: '100px' },
        { feld: 'pause', titel: 'Pause Min.', typ: 'zahl', breite: '80px', schritt: 5 },
      ],
    },
    {
      titel: 'Fahrt (falls vereinbart)', spalten: 2, gesperrt: true, felder: [
        { feld: 'fahrtzeit', label: 'Fahrtzeit gesamt (Min.)', typ: 'zahl', schritt: 5 },
        { feld: 'fahrtkmEinfach', label: 'Fahrtstrecke einfach (km)', typ: 'zahl' },
      ],
    },
    {
      titel: 'Material', liste: 'positionen', gesperrt: true, hinzufuegen: 'Material hinzufügen',
      neueZeile: { beschreibung: '', menge: 1, einheit: 'Stk', einzelpreis: 0 },
      spalten: positionsSpalten('NYM-J 3x1,5'),
    },
    {
      titel: 'Geräte (nur wenn abgerechnet)', liste: 'geraete', gesperrt: true, hinzufuegen: 'Gerät hinzufügen',
      neueZeile: { beschreibung: '', menge: 1, einheit: 'h', einzelpreis: 0 },
      spalten: positionsSpalten('Mauernutfräse'),
    },
    {
      titel: 'Preise', spalten: 1, felder: [
        {
          feld: 'preiseZeigen', label: 'Preise mit auf den Zettel', typ: 'haken',
          hinweis: 'Ohne Haken bestätigt der Kunde nur Arbeiten, Zeiten und Material. Die Preise kommen dann auf die Rechnung.',
        },
      ],
    },
    {
      titel: 'Kalkulationssätze', spalten: 4, nurWenn: 'preiseZeigen', felder: [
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
      titel: 'Unterschrift', spalten: 1, felder: [
        { feld: 'unterschriftName', label: 'Name des Unterschreibenden', platzhalter: 'Frau Beispiel' },
        { feld: 'unterschriftKunde', label: 'Unterschrift Auftraggeber', typ: 'unterschrift', datumFeld: 'unterschriftKundeAm' },
        { feld: 'unterschriftMonteurName', label: 'Name Monteur', platzhalter: 'Leer: erste Person bei den Arbeitszeiten' },
        { feld: 'unterschriftMonteur', label: 'Unterschrift Monteur', typ: 'unterschrift', datumFeld: 'unterschriftMonteurAm' },
      ],
    },
  ],
  fehlt: d => {
    const luecken: [boolean, string, string][] = [
      [!d.firmaName.trim(), 'firmaName', 'Firmenname'],
      [!d.kundeName.trim(), 'kundeName', 'Auftraggeber'],
      [!d.baustelle.trim() && !d.kundeStrasse.trim(), 'baustelle', 'Baustelle'],
      [!d.taetigkeit.trim(), 'taetigkeit', 'Ausgeführte Arbeiten'],
      [!zeitZeilen(d).length || zeitZeilen(d).some(z => !z.name.trim() || !z.beginn || !z.ende), 'zeiten', 'Arbeitszeiten mit Name, Beginn und Ende'],
      [!d.unterschriftName.trim(), 'unterschriftName', 'Name des Unterschreibenden'],
    ]
    return luecken.filter(l => l[0]).map(([, ziel, text]) => ({ ziel, text }))
  },
  kalkulation: d => {
    if (!d.preiseZeigen) {
      return {
        zeilen: [['Personen', String(zeitZeilen(d).length)], ['Material', String(gefuellt(d.positionen).length)], ['Geräte', String(gefuellt(d.geraete).length)]],
        gesamt: ['Stunden', `${fmtZahl(runde(summeStunden(d)))} h`],
      }
    }
    const e = calcErgebnis(d)
    return {
      zeilen: [
        ['Stunden', `${fmtZahl(runde(summeStunden(d)))} h`],
        ['Arbeitslohn', fmtEur(e.arbeitslohn)],
        ['Fahrtkosten', fmtEur(e.fahrtkostenNetto)],
        [`Material +${d.materialAufschlag}%`, fmtEur(e.materialMitAuf)],
        ['Geräte', fmtEur(e.geraeteNetto)],
        ['Nettobetrag', fmtEur(e.netto)],
        [`MwSt. ${d.mwst}%`, fmtEur(e.mwstBetrag)],
      ],
      gesamt: ['Gesamt brutto', fmtEur(e.brutto)],
    }
  },
}
