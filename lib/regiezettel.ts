// Gemeinsam genutzt von Seite und Server.

/** Pfad, unter dem das Tool auf flow-gen.ai hängt. Muss mit next.config.js übereinstimmen. */
export const PFAD = '/handwerk/elektro-regiezettel'

/** Der Preis steht nur hier: Anzeige und Abbuchung können nicht auseinanderlaufen. */
export const PREIS_CENT = 390
export const PREIS_TEXT = '3,90 €'

/** So lange nach der Zahlung kann das PDF heruntergeladen werden. */
export const GUELTIG_STUNDEN = 48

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
  fahrtzeit: number
  fahrtkmEinfach: number
  arbeitsstunden: number
  stundenlohn: number
  kmPauschale: number
  materialAufschlag: number
  mwst: number
  positionen: Position[]
}

export function calcErgebnis(d: RegieDaten) {
  const fahrtkostenNetto = d.fahrtkmEinfach * 2 * d.kmPauschale
  const fahrtzeit_h      = d.fahrtzeit / 60
  const arbeitslohn      = (d.arbeitsstunden + fahrtzeit_h) * d.stundenlohn
  const materialNetto    = d.positionen.reduce((s, p) => s + p.menge * p.einzelpreis, 0)
  const materialMitAuf   = materialNetto * (1 + d.materialAufschlag / 100)
  const netto            = arbeitslohn + fahrtkostenNetto + materialMitAuf
  const mwstBetrag       = netto * (d.mwst / 100)
  const brutto           = netto + mwstBetrag
  return {
    fahrtkostenNetto: round2(fahrtkostenNetto),
    arbeitslohn:      round2(arbeitslohn),
    materialNetto:    round2(materialNetto),
    materialMitAuf:   round2(materialMitAuf),
    netto:            round2(netto),
    mwstBetrag:       round2(mwstBetrag),
    brutto:           round2(brutto),
  }
}

function round2(n: number) { return Math.round(n * 100) / 100 }
export function fmtEur(n: number) {
  return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'
}
export function todayStr() {
  return new Date().toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day:'2-digit', month:'2-digit', year:'numeric' })
}

const TEXTFELDER = [
  'firmaName', 'firmaStrasse', 'firmaPlzOrt', 'firmaTel',
  'kundeName', 'kundeStrasse', 'kundePlzOrt', 'auftragNr', 'datum',
] as const
const ZAHLFELDER = [
  'fahrtzeit', 'fahrtkmEinfach', 'arbeitsstunden', 'stundenlohn',
  'kmPauschale', 'materialAufschlag', 'mwst',
] as const

const text = (v: unknown) => (typeof v === 'string' ? v.slice(0, 200) : '')
const zahl = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(v, -1e7), 1e7) : 0

/** Macht aus beliebigen Daten (Browser, Zwischenspeicher) gültige Formulardaten oder null. */
export function bereinigeDaten(roh: unknown): RegieDaten | null {
  if (!roh || typeof roh !== 'object') return null
  const r = roh as Record<string, unknown>
  if (!Array.isArray(r.positionen) || r.positionen.length > 200) return null
  const d: Record<string, unknown> = {}
  for (const k of TEXTFELDER) d[k] = text(r[k])
  for (const k of ZAHLFELDER) d[k] = zahl(r[k])
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.datum as string) || isNaN(Date.parse(d.datum as string))) d.datum = ''
  d.positionen = r.positionen.map((p: any, i: number) => ({
    id: text(p?.id) || String(i),
    beschreibung: text(p?.beschreibung),
    menge: zahl(p?.menge),
    einheit: text(p?.einheit),
    einzelpreis: zahl(p?.einzelpreis),
  }))
  return d as unknown as RegieDaten
}
