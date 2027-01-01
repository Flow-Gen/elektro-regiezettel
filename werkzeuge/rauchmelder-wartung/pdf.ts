import { Beleg, druckbareDaten } from '../../baukasten/pdf'
import {
  BAUWEISE, GESAMT, JA_NEIN, PUNKTE, ZUGANG, datumText, geprueft, keinZugang, maengelVon, naechsterTermin,
  stand, summe, terminVon, type Firma, type Objekt, type Wohnung,
} from './daten'
import { PFAD } from './definition'

const HINWEIS = 'Dieses Protokoll dokumentiert die Angaben der prüfenden Person. Es ersetzt weder die Prüfung noch die Anleitung des Herstellers.'
const KURZ = { ok: 'ok', mangel: 'M', entf: '–', '': 'n.g.' }
const LEGENDE = [
  ...PUNKTE.map((p, i) => `${i + 1} = ${p}`),
  'ok = in Ordnung, M = Mangel, – = entfällt, n.g. = nicht geprüft',
].join('\n')

const kopf = (f: Firma, titel: string, datum: string) =>
  new Beleg({ firma: f.name, anschrift: [f.anschrift, f.ort, f.telefon, f.email], titel, datum, logo: f.logo })

const adressen = (b: Beleg, o: Objekt, w?: Wohnung, mitName = true) =>
  b.adressen(
    { titel: 'Auftraggeber', zeilen: [o.auftraggeber] },
    { titel: 'Objekt', zeilen: [o.name || o.strasse, ...(o.name ? [o.strasse] : []), o.ort, ...(w ? [`Wohnung: ${w.bezeichnung}`] : []), ...(w && mitName && w.bewohner ? [`Bewohner: ${w.bewohner}`] : [])] },
  )

const melderSpalten = [
  { titel: 'Nr.', breite: 8 },
  { titel: 'Raum', breite: 25 },
  { titel: 'Typ / Seriennummer', breite: 33 },
  ...PUNKTE.map((_, i) => ({ titel: String(i + 1), breite: 8.4 })),
  { titel: 'Tausch bis', breite: 19 },
  { titel: 'Bemerkung' },
]

/** A) Protokoll einer Wohnung */
export function protokoll(firma: Firma, objekt: Objekt, wohnung: Wohnung) {
  const [f, o, w] = druckbareDaten([firma, objekt, wohnung] as const)
  const p = w.pruefung
  const b = kopf(f, 'Rauchmelder-Wartung', p.datum)
  adressen(b, o, w)
  b.werte('Rundgang', [
    ['Datum der Prüfung', datumText(p.datum) || 'nicht angegeben'],
    ['Prüfer', p.pruefer || 'nicht angegeben'],
    ['Zugang', p.zugang ? ZUGANG[p.zugang] : 'nicht angegeben'],
    ['Raumnutzung geändert?', p.nutzung ? JA_NEIN[p.nutzung] : 'nicht angegeben'],
    ['Melder in allen vorgesehenen Räumen?', p.alleRaeume ? JA_NEIN[p.alleRaeume] : 'nicht angegeben'],
  ])
  if (p.zugang === 'teil') b.text('Zugang nur teilweise', p.raeume)
  b.tabelle('Rauchmelder', melderSpalten, w.melder.map((m, i) => {
    const c = p.checks[m.id]
    const s = stand(m, c)
    const zu = keinZugang(p)
    return [
      String(i + 1), m.raum, [m.typ, s.serie].filter(Boolean).join('\n'),
      ...PUNKTE.map((_, n) => KURZ[zu ? '' : c?.punkte[n] ?? '']),
      datumText(s.tauschBis),
      [c?.getauscht && 'getauscht', c?.batterie && 'Batterie gewechselt', c?.bemerkung, m.bauweise && `Bauweise ${BAUWEISE[m.bauweise][0]}`].filter(Boolean).join(', '),
    ]
  }))
  b.text('Prüfpunkte', LEGENDE)
  b.tabelle('Mängel', [{ titel: 'Raum', breite: 28 }, { titel: 'Was' }, { titel: 'Maßnahme', breite: 45 }, { titel: 'Frist', breite: 20 }],
    maengelVon(w).map(x => [x.raum, x.was, x.massnahme, datumText(x.frist)]))
  const termin = naechsterTermin(w)
  b.werte('Ergebnis', [
    ['Gesamtergebnis', p.gesamt ? GESAMT[p.gesamt] : 'nicht angegeben'],
    ['Nächste Inspektion', datumText(termin) || 'nach Angabe des Herstellers'],
  ])
  if (p.nichtAngetroffen) b.text('Unterschrift Bewohner', 'Bewohner nicht angetroffen.')
  b.unterschriften(`Prüfer: ${p.pruefer}`, p.nichtAngetroffen ? 'Bewohner: nicht angetroffen' : `Bewohner (freiwillig): ${w.bewohner}`,
    [p.signPruefer, p.nichtAngetroffen ? '' : p.signBewohner])
  return b.fertig(PFAD, HINWEIS)
}

/** B) Sammelbericht fürs Haus. Ohne Bewohnernamen, damit er an die Verwaltung gehen kann. */
export function sammelbericht(firma: Firma, objekt: Objekt) {
  const [f, o] = druckbareDaten([firma, objekt] as const)
  const s = summe(o)
  const daten = o.wohnungen.map(w => w.pruefung.datum).filter(Boolean).sort()
  const b = kopf(f, 'Sammelbericht', daten.at(-1) ?? '')
  adressen(b, o)
  b.werte('Überblick', [
    ['Wohnungen gesamt', String(s.wohnungen)],
    ['davon geprüft', String(s.geprueft)],
    ['davon ohne Zugang', String(s.keinZugang)],
    ['Rauchmelder gesamt', String(s.melder)],
    ['davon in Ordnung', String(s.ok)],
    ['davon mit Mangel', String(s.mangel)],
    ['davon nicht (vollständig) geprüft', String(s.offen)],
    ['getauscht', String(s.getauscht)],
    ['Nächste Inspektion', datumText(terminVon(o)) || 'nach Angabe des Herstellers'],
  ])
  b.tabelle('Wohnungen', [{ titel: 'Wohnung' }, { titel: 'Datum', breite: 22 }, { titel: 'Zugang', breite: 36 }, { titel: 'Status', breite: 36 }],
    o.wohnungen.map(w => [w.bezeichnung, datumText(w.pruefung.datum), w.pruefung.zugang ? ZUGANG[w.pruefung.zugang] : '', geprueft(w) ? 'geprüft' : 'nicht geprüft']))
  b.tabelle('Offene Mängel', [{ titel: 'Wohnung / Raum', breite: 40 }, { titel: 'Was' }, { titel: 'Maßnahme', breite: 40 }, { titel: 'Frist', breite: 20 }],
    o.wohnungen.flatMap(w => maengelVon(w).map(x => [`${w.bezeichnung}, ${x.raum}`, x.was, x.massnahme, datumText(x.frist)])))
  b.tabelle('Tausch fällig oder in den nächsten 12 Monaten', [{ titel: 'Wohnung' }, { titel: 'Raum', breite: 40 }, { titel: 'Tausch bis', breite: 30 }],
    s.tausch.map(x => [x.w.bezeichnung, x.m.raum, datumText(x.bis)]))
  b.unterschriften(`Prüfer: ${f.pruefer}`, 'Auftraggeber')
  return b.fertig(PFAD, HINWEIS)
}

/** C) Leere Liste zum Ausfüllen auf Papier, der Bestand ist schon eingetragen. */
export function leereListe(firma: Firma, objekt: Objekt) {
  const [f, o] = druckbareDaten([firma, objekt] as const)
  const b = kopf(f, 'Rundgang-Liste', '')
  adressen(b, o)
  for (const w of o.wohnungen) {
    b.tabelle(`${w.bezeichnung}    Datum: ______    Zugang: ______`, melderSpalten,
      w.melder.map((m, i) => [String(i + 1), m.raum, [m.typ, m.serie].filter(Boolean).join('\n'), ...PUNKTE.map(() => ''), datumText(stand(m).tauschBis), '']))
  }
  b.text('Prüfpunkte', LEGENDE)
  b.unterschriften('Datum, Unterschrift Prüfer', 'Name in Druckschrift')
  return b.fertig(PFAD, HINWEIS)
}
