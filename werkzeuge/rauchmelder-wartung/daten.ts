// Datenmodell und Regeln der Rauchmelder-Wartung. Läuft nur im Browser, nichts davon geht an den Server.

export const PUNKTE = [
  'Melder vorhanden und fest montiert',
  'Keine sichtbaren Schäden, nicht überstrichen',
  'Öffnungen für Rauch und Ton frei und sauber',
  'Umkreis von 0,5 m frei',
  'Funktionstest über die Testtaste erfolgreich',
  'Stromversorgung in Ordnung (keine Batteriewarnung)',
  'Tauschdatum nicht überschritten',
]
export const ERGEBNIS = { ok: 'in Ordnung', mangel: 'Mangel', entf: 'entfällt' } as const
export const ZUGANG = { da: 'angetroffen', keiner: 'kein Zugang', verweigert: 'Zugang verweigert', teil: 'nur teilweise' } as const
export const BAUWEISE = {
  '': 'unbekannt',
  A: 'A: ohne Ferninspektion',
  B: 'B: teilweise Ferninspektion',
  C: 'C: komplett Ferninspektion',
} as const
export const JA_NEIN = { ja: 'ja', nein: 'nein', offen: 'nicht beurteilt' } as const
export const GESAMT = { ja: 'Bestanden', nein: 'Nicht bestanden, Mängel offen' } as const

export type Ergebnis = keyof typeof ERGEBNIS | ''

export interface Check {
  punkte: Ergebnis[]
  getauscht: boolean
  neueSerie: string
  neuesDatum: string
  batterie: boolean
  bemerkung: string
  massnahme: string
  frist: string
}
export interface Melder { id: string; raum: string; typ: string; serie: string; inbetrieb: string; tausch: string; bauweise: keyof typeof BAUWEISE }
export interface Pruefung {
  datum: string
  pruefer: string
  zugang: keyof typeof ZUGANG | ''
  raeume: string
  checks: Record<string, Check>
  nutzung: keyof typeof JA_NEIN | ''
  alleRaeume: keyof typeof JA_NEIN | ''
  maengel: string
  gesamt: keyof typeof GESAMT | ''
  naechste: string
  signPruefer: string
  signBewohner: string
  nichtAngetroffen: boolean
}
export interface Wohnung { id: string; bezeichnung: string; bewohner: string; melder: Melder[]; pruefung: Pruefung }
export interface Objekt { id: string; auftraggeber: string; strasse: string; ort: string; name: string; wohnungen: Wohnung[] }
export interface Firma { name: string; anschrift: string; ort: string; telefon: string; email: string; logo: string; pruefer: string }
export interface Bestand { firma: Firma; objekte: Objekt[] }

export const neueId = () => Math.random().toString(36).slice(2, 10)
export const neuerCheck = (): Check => ({ punkte: PUNKTE.map(() => '' as const), getauscht: false, neueSerie: '', neuesDatum: '', batterie: false, bemerkung: '', massnahme: '', frist: '' })
export const neuePruefung = (): Pruefung => ({ datum: '', pruefer: '', zugang: '', raeume: '', checks: {}, nutzung: '', alleRaeume: '', maengel: '', gesamt: '', naechste: '', signPruefer: '', signBewohner: '', nichtAngetroffen: false })
export const neuerMelder = (): Melder => ({ id: neueId(), raum: '', typ: '', serie: '', inbetrieb: '', tausch: '', bauweise: '' })
export const neueWohnung = (): Wohnung => ({ id: neueId(), bezeichnung: '', bewohner: '', melder: [neuerMelder()], pruefung: neuePruefung() })
export const neuesObjekt = (): Objekt => ({ id: neueId(), auftraggeber: '', strasse: '', ort: '', name: '', wohnungen: [] })
export const leererBestand = (): Bestand => ({ firma: { name: '', anschrift: '', ort: '', telefon: '', email: '', logo: '', pruefer: '' }, objekte: [] })

/** Gleiche Räume und Typen, aber neue Seriennummern und leere Ergebnisse. */
export const verdoppelt = (w: Wohnung): Wohnung => ({
  ...neueWohnung(),
  bezeichnung: `${w.bezeichnung} (Kopie)`,
  melder: w.melder.map(m => ({ ...m, id: neueId(), serie: '' })),
})

/** Neue Prüfung: der Bestand bleibt (getauschte Melder mit neuen Daten), alle Ergebnisse und Unterschriften werden leer. */
export const neueRunde = (o: Objekt): Objekt => ({
  ...o,
  wohnungen: o.wohnungen.map(w => ({
    ...w,
    melder: w.melder.map(m => {
      const c = w.pruefung.checks[m.id]
      return c?.getauscht ? { ...m, serie: c.neueSerie, inbetrieb: c.neuesDatum, tausch: '' } : m
    }),
    pruefung: neuePruefung(),
  })),
})

/* ---------- Fristen ---------- */

export const heute = () => new Date().toLocaleDateString('sv-SE')
export const datumText = (iso: string) => (iso ? iso.split('-').reverse().join('.') : '')

/** Gleicher Tag einige Monate später; gibt es ihn nicht (31.02.), dann der Monatsletzte. */
export function plusMonate(iso: string, monate: number) {
  if (!iso) return ''
  const [j, m, t] = iso.split('-').map(Number)
  const letzter = new Date(Date.UTC(j, m - 1 + monate + 1, 0))
  letzter.setUTCDate(Math.min(t, letzter.getUTCDate()))
  return letzter.toISOString().slice(0, 10)
}

/** Stand des Melders nach dieser Prüfung, also bei Tausch der neue. */
export function stand(m: Melder, c?: Check) {
  const s = c?.getauscht ? { serie: c.neueSerie, inbetrieb: c.neuesDatum, tausch: '' } : m
  return { serie: s.serie, inbetrieb: s.inbetrieb, tauschBis: s.tausch || plusMonate(s.inbetrieb, 120) }
}

/** Bauweise B und C haben andere Abstände, dann schlagen wir keinen Termin vor. */
export const ohneVorschlag = (w: Wohnung) => w.melder.some(m => m.bauweise === 'B' || m.bauweise === 'C')
export const naechsterTermin = (w: Wohnung) =>
  w.pruefung.naechste || (ohneVorschlag(w) ? '' : plusMonate(w.pruefung.datum, 12))
export const terminVon = (o: Objekt) => o.wohnungen.map(naechsterTermin).filter(Boolean).sort()[0] ?? ''

/* ---------- Auswertung ---------- */

export const keinZugang = (p: Pruefung) => p.zugang === 'keiner' || p.zugang === 'verweigert'

export type MelderStatus = 'ok' | 'mangel' | 'offen'
export function melderStatus(w: Wohnung, m: Melder): MelderStatus {
  const c = w.pruefung.checks[m.id]
  if (!c || keinZugang(w.pruefung)) return 'offen'
  if (c.punkte.includes('mangel')) return 'mangel'
  return c.punkte.every(Boolean) ? 'ok' : 'offen'
}

/** Eine Wohnung gilt nur mit Zugang und mindestens einem Ergebnis als geprüft. */
export const geprueft = (w: Wohnung) =>
  !keinZugang(w.pruefung) && w.melder.some(m => w.pruefung.checks[m.id]?.punkte.some(Boolean))

export interface Mangel { melder?: Melder; raum: string; was: string; massnahme: string; frist: string }
export function maengelVon(w: Wohnung): Mangel[] {
  if (keinZugang(w.pruefung)) return []
  const aus = w.melder.flatMap(m => {
    const c = w.pruefung.checks[m.id]
    const was = PUNKTE.filter((_, i) => c?.punkte[i] === 'mangel')
    return c && was.length ? [{ melder: m, raum: m.raum, was: `Nicht erfüllt: ${was.join('; ')}`, massnahme: c.massnahme, frist: c.frist }] : []
  })
  const weitere = w.pruefung.maengel.trim()
  return weitere ? [...aus, { raum: 'Wohnung', was: weitere, massnahme: '', frist: '' }] : aus
}

export function summe(o: Objekt) {
  const melder = o.wohnungen.flatMap(w => w.melder.map(m => ({ w, m, status: melderStatus(w, m), c: w.pruefung.checks[m.id] })))
  const grenze = plusMonate(heute(), 12)
  return {
    wohnungen: o.wohnungen.length,
    geprueft: o.wohnungen.filter(geprueft).length,
    keinZugang: o.wohnungen.filter(w => keinZugang(w.pruefung)).length,
    melder: melder.length,
    ok: melder.filter(x => x.status === 'ok').length,
    mangel: melder.filter(x => x.status === 'mangel').length,
    offen: melder.filter(x => x.status === 'offen').length,
    getauscht: melder.filter(x => x.c?.getauscht).length,
    /** Tausch fällig oder in den nächsten 12 Monaten */
    tausch: melder.map(x => ({ ...x, bis: stand(x.m, x.c).tauschBis })).filter(x => x.bis && x.bis <= grenze),
  }
}

/* ---------- Kalenderdatei ---------- */

export function kalender(o: Objekt, datum: string) {
  const text = (t: string) => t.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, ' ')
  const tag = (iso: string) => iso.replaceAll('-', '')
  const ende = new Date(Date.parse(datum) + 86400000).toISOString().slice(0, 10)
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//flow-gen.ai//Rauchmelder//DE', 'BEGIN:VEVENT',
    `UID:${o.id}-${tag(datum)}@flow-gen.ai`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${tag(datum)}`,
    `DTEND;VALUE=DATE:${tag(ende)}`,
    `SUMMARY:${text(`Rauchmelder-Wartung: ${[o.strasse, o.ort].filter(Boolean).join(', ')}`)}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}

/* ---------- Gespeicherte und geladene Daten prüfen ---------- */

const text = (v: unknown, max = 300) => (typeof v === 'string' ? v.slice(0, max) : '')
const id = (v: unknown) => (typeof v === 'string' && /^[a-z0-9]{1,20}$/.test(v) ? v : neueId())
const datum = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(text(v)) && !isNaN(Date.parse(v as string)) ? (v as string) : '')
const aus = <T extends object>(liste: T, v: unknown) => (typeof v === 'string' && Object.hasOwn(liste, v) ? (v as keyof T) : '')
const bild = (v: unknown) => (typeof v === 'string' && v.length < 600_000 && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '')
const liste = (v: unknown): any[] => (Array.isArray(v) ? v.slice(0, 500).filter(x => x && typeof x === 'object') : [])

/** Macht aus einer gespeicherten Datei wieder gültige Daten, oder null, wenn es keine Bestandsdatei ist. */
export function lies(roh: any): Bestand | null {
  if (!roh || typeof roh !== 'object' || !Array.isArray(roh.objekte)) return null
  const f = roh.firma ?? {}
  return {
    firma: { name: text(f.name), anschrift: text(f.anschrift), ort: text(f.ort), telefon: text(f.telefon), email: text(f.email), logo: bild(f.logo), pruefer: text(f.pruefer) },
    objekte: liste(roh.objekte).map(o => ({
      id: id(o.id), auftraggeber: text(o.auftraggeber), strasse: text(o.strasse), ort: text(o.ort), name: text(o.name),
      wohnungen: liste(o.wohnungen).map(w => {
        const p = w.pruefung ?? {}
        return {
          id: id(w.id), bezeichnung: text(w.bezeichnung), bewohner: text(w.bewohner),
          melder: liste(w.melder).map(m => ({
            id: id(m.id), raum: text(m.raum), typ: text(m.typ), serie: text(m.serie),
            inbetrieb: datum(m.inbetrieb), tausch: datum(m.tausch), bauweise: aus(BAUWEISE, m.bauweise),
          })),
          pruefung: {
            datum: datum(p.datum), pruefer: text(p.pruefer), zugang: aus(ZUGANG, p.zugang), raeume: text(p.raeume),
            checks: Object.fromEntries(Object.entries(p.checks ?? {}).slice(0, 500).map(([k, c]: [string, any]) => [k, {
              punkte: PUNKTE.map((_, i) => aus(ERGEBNIS, c?.punkte?.[i])),
              getauscht: c?.getauscht === true, neueSerie: text(c?.neueSerie), neuesDatum: datum(c?.neuesDatum),
              batterie: c?.batterie === true, bemerkung: text(c?.bemerkung), massnahme: text(c?.massnahme), frist: datum(c?.frist),
            }])),
            nutzung: aus(JA_NEIN, p.nutzung), alleRaeume: aus(JA_NEIN, p.alleRaeume), maengel: text(p.maengel, 2000),
            gesamt: aus(GESAMT, p.gesamt), naechste: datum(p.naechste),
            signPruefer: bild(p.signPruefer), signBewohner: bild(p.signBewohner), nichtAngetroffen: p.nichtAngetroffen === true,
          },
        }
      }),
    })),
  }
}
