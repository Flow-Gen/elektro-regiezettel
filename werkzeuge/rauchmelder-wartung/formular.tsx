'use client'

import { useEffect, useId, useState, type ReactNode } from 'react'
import { Unterschrift } from '../../baukasten/unterschrift'
import { GRATIS, PFAD, PREIS_TEXT, definition } from './definition'
import { leereListe, protokoll, sammelbericht } from './pdf'
import {
  BAUWEISE, ERGEBNIS, GESAMT, JA_NEIN, PUNKTE, ZUGANG, datumText, geprueft, heute, kalender, keinZugang, leererBestand, lies,
  maengelVon, melderStatus, naechsterTermin, neueRunde, neueWohnung, neuerCheck, neuerMelder, neuesObjekt, ohneVorschlag, stand,
  summe, terminVon, verdoppelt, type Bestand, type Check, type Melder, type Objekt, type Pruefung, type Wohnung,
} from './daten'
import './rauchmelder.css'

const SPEICHER = 'rwm_bestand'
const FREI = 'rwm_frei'
const ENTWURF = definition.status === 'entwurf'

const dateiteil = (t: string) => t.normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')

function speichere(name: string, inhalt: ArrayBuffer | string, typ: string) {
  const url = URL.createObjectURL(new Blob([inhalt], { type: typ }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
const pdf = (name: string, inhalt: () => ArrayBuffer) => speichere(`${name}.pdf`, inhalt(), 'application/pdf')

/** Logo verkleinern, damit es in den Browserspeicher und ins PDF passt. */
async function kleinesBild(datei: File) {
  const bild = await createImageBitmap(datei)
  const f = Math.min(1, 400 / Math.max(bild.width, bild.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bild.width * f)
  c.height = Math.round(bild.height * f)
  c.getContext('2d')!.drawImage(bild, 0, 0, c.width, c.height)
  return c.toDataURL('image/png')
}

export default function Formular({ children }: { children?: ReactNode }) {
  const [b, setB] = useState<Bestand>(leererBestand)
  const [geladen, setGeladen] = useState(false)
  const [kauf, setKauf] = useState('')
  const [probe, setProbe] = useState(false)
  const [kaufen, setKaufen] = useState(false)
  const [laeuft, setLaeuft] = useState(false)
  const [meldung, setMeldung] = useState('')
  const [ort, setOrt] = useState('')
  const frei = !!kauf || probe

  function merkeKauf(id: string) {
    setKauf(id)
    try { localStorage.setItem(FREI, id) } catch { /* Speicher gesperrt */ }
  }

  /** Fragt den Server. Ohne Netz bleibt eine gemerkte Freischaltung bestehen. */
  async function pruefe(id: string, neu: boolean) {
    try {
      const res = await fetch(`${PFAD}/api/kauf?session_id=${encodeURIComponent(id)}`)
      if (res.ok) {
        merkeKauf(id)
        if (neu) setMeldung('Freigeschaltet. Sichere jetzt deine Liste als Datei, darin steckt auch deine Freischaltung.')
        return
      }
      if (neu) setMeldung((await res.json().catch(() => null))?.error || 'Die Zahlung konnte nicht geprüft werden.')
      if (res.status < 500 && res.status !== 402) {
        setKauf(k => (k === id ? '' : k))
        try { if (localStorage.getItem(FREI) === id) localStorage.removeItem(FREI) } catch { /* Speicher gesperrt */ }
      }
    } catch {
      if (neu) setMeldung('Die Zahlung konnte gerade nicht geprüft werden. Bitte die Seite neu laden.')
    }
  }

  useEffect(() => {
    let gemerkt = ''
    try {
      setB(lies(JSON.parse(localStorage.getItem(SPEICHER) || 'null')) ?? leererBestand())
      gemerkt = localStorage.getItem(FREI) || ''
    } catch { setMeldung('Der Browser lässt nichts speichern. Sichere deine Liste als Datei.') }
    setGeladen(true)

    const params = new URLSearchParams(window.location.search)
    const neu = params.get('session_id')
    if (neu || params.has('cancelled')) window.history.replaceState(null, '', window.location.pathname)
    if (gemerkt) setKauf(gemerkt)
    if (neu) {
      // Auch bei Netzproblemen nicht verlieren: gemerkt wird sofort, freigeschaltet erst nach Prüfung
      try { localStorage.setItem(FREI, neu) } catch { /* Speicher gesperrt */ }
      pruefe(neu, true)
    } else if (gemerkt) pruefe(gemerkt, false)

    // Die Zurück-Taste am Handy führt eine Ebene nach oben
    const lies_ort = () => { setOrt(window.location.hash.slice(1)); window.scrollTo(0, 0) }
    setOrt(window.location.hash.slice(1))
    window.addEventListener('hashchange', lies_ort)
    return () => window.removeEventListener('hashchange', lies_ort)
  }, [])

  useEffect(() => {
    if (!geladen) return
    try { localStorage.setItem(SPEICHER, JSON.stringify(b)) }
    catch { setMeldung('Der Browserspeicher ist voll. Sichere deine Liste jetzt als Datei.') }
  }, [b, geladen])

  const [oid, wid] = ort.split('/')
  const o = b.objekte.find(x => x.id === oid)
  const w = o?.wohnungen.find(x => x.id === wid)
  const geheZu = (ziel: string) => { window.location.hash = ziel }

  const setObjekt = (neu: Objekt) => setB(v => ({ ...v, objekte: v.objekte.map(x => (x.id === neu.id ? neu : x)) }))
  const setWohnung = (neu: Wohnung) => o && setObjekt({ ...o, wohnungen: o.wohnungen.map(x => (x.id === neu.id ? neu : x)) })

  /** Ohne Kauf gibt es die Protokolle nur im kleinen Umfang */
  const zuGross = !frei && (b.objekte.length > GRATIS.objekte || b.objekte.some(x => x.wohnungen.length > GRATIS.wohnungen))
  const nurBezahlt = (aktion: () => void) => () => (frei ? aktion() : setKaufen(true))
  const wennErlaubt = (aktion: () => void) => () => (zuGross ? setKaufen(true) : aktion())

  function neuesHaus() {
    if (!frei && b.objekte.length >= GRATIS.objekte) return setKaufen(true)
    const neu = neuesObjekt()
    setB(v => ({ ...v, objekte: [...v.objekte, neu] }))
    geheZu(neu.id)
  }
  function neueWohnungIn(haus: Objekt, vorlage?: Wohnung) {
    if (!frei && haus.wohnungen.length >= GRATIS.wohnungen) return setKaufen(true)
    const neu = vorlage ? verdoppelt(vorlage) : neueWohnung()
    setObjekt({ ...haus, wohnungen: [...haus.wohnungen, neu] })
    if (!vorlage) geheZu(`${haus.id}/${neu.id}`)
  }

  async function zahlen() {
    setLaeuft(true)
    try {
      const res = await fetch(`${PFAD}/api/create-checkout`, { method: 'POST' })
      const json = await res.json()
      if (!res.ok || !json.url) throw new Error(json.error)
      window.location.href = json.url
    } catch (e: any) {
      setMeldung(e.message || 'Die Zahlung konnte nicht gestartet werden.')
      setKaufen(false)
    } finally {
      setLaeuft(false)
    }
  }

  function sichern() {
    speichere(`Rauchmelder-Bestand_${heute()}.json`, JSON.stringify({ ...b, freischaltung: kauf }), 'application/json')
  }
  async function laden(datei: File) {
    try {
      const roh = JSON.parse(await datei.text())
      const neu = lies(roh)
      if (!neu) throw new Error()
      if (b.objekte.length && !confirm('Die Liste in diesem Browser durch die Datei ersetzen?')) return
      setB(neu)
      geheZu('')
      setMeldung('Liste geladen.')
      if (typeof roh.freischaltung === 'string' && roh.freischaltung && !kauf) pruefe(roh.freischaltung, false)
    } catch {
      setMeldung('Diese Datei ist keine gesicherte Rauchmelder-Liste.')
    }
  }

  return (
    <div className="rw">
      <div className="rw-leiste"><b>flow-gen.ai</b><span>Werkzeuge für Handwerker</span></div>

      {!o && (
        <header className="rw-kopf">
          <div>
            <p className="rw-zeile">Für Elektriker und Hausmeisterdienste</p>
            <h1>Rauchmelder-Wartungsprotokoll für mehrere Wohnungen</h1>
            <p>Haus einmal anlegen, dann Wohnung für Wohnung am Handy abhaken. Am Ende gibt es je Wohnung ein Protokoll, fürs Haus einen Sammelbericht und den nächsten Termin für den Kalender.</p>
            <p className="rw-merkmale"><span>Kein Konto</span><span>Bis {GRATIS.wohnungen} Wohnungen gratis</span><span>{PREIS_TEXT} einmalig</span></p>
          </div>
        </header>
      )}

      <div className="rw-inhalt">
        {ENTWURF && (
          <p className="rw-entwurf">
            Entwurf, noch nicht öffentlich. Bitte hier nicht bezahlen.{' '}
            <label><input type="checkbox" checked={probe} onChange={e => setProbe(e.target.checked)} /> Zum Ansehen alles freischalten</label>
          </p>
        )}
        {meldung && <p role="alert" className="rw-meldung">{meldung}</p>}

        {w && o ? (
          <WohnungAnsicht key={w.id} b={b} o={o} w={w} setze={setWohnung} frei={frei} nurBezahlt={() => setKaufen(true)}
            merkePruefer={pruefer => setB(v => ({ ...v, firma: { ...v.firma, pruefer } }))}
            drucke={wennErlaubt(() => pdf(`Rauchmelder-Protokoll_${dateiteil(`${o.strasse} ${w.bezeichnung}`)}`, () => protokoll(b.firma, o, w)))} />
        ) : o ? (
          <>
            <a className="rw-zurueck" href="#">← Alle Häuser</a>
            <h2>{o.strasse || 'Neues Haus'}</h2>
            <div className="rw-felder">
              <Eingabe label="Auftraggeber *" wert={o.auftraggeber} setze={v => setObjekt({ ...o, auftraggeber: v })} />
              <Eingabe label="Straße und Nr. *" wert={o.strasse} setze={v => setObjekt({ ...o, strasse: v })} />
              <Eingabe label="PLZ und Ort *" wert={o.ort} setze={v => setObjekt({ ...o, ort: v })} />
              <Eingabe label="Objektname" wert={o.name} setze={v => setObjekt({ ...o, name: v })} />
            </div>

            <h3>Wohnungen</h3>
            <ul className="rw-liste">
              {o.wohnungen.map(x => (
                <li key={x.id}>
                  <a href={`#${o.id}/${x.id}`}>
                    <b>{x.bezeichnung || 'Ohne Bezeichnung'}</b>
                    <small>{x.melder.length} Melder · {keinZugang(x.pruefung) ? ZUGANG[x.pruefung.zugang as 'keiner'] : geprueft(x) ? `geprüft am ${datumText(x.pruefung.datum)}` : 'noch offen'}{maengelVon(x).length ? ' · mit Mangel' : ''}</small>
                  </a>
                  <button className="rw-knopf" onClick={() => neueWohnungIn(o, x)}>Wohnung verdoppeln</button>
                  <button className="rw-knopf" aria-label={`${x.bezeichnung} löschen`} onClick={() => confirm(`${x.bezeichnung || 'Diese Wohnung'} löschen?`) && setObjekt({ ...o, wohnungen: o.wohnungen.filter(y => y.id !== x.id) })}>Löschen</button>
                </li>
              ))}
            </ul>
            <button className="rw-knopf rw-haupt" onClick={() => neueWohnungIn(o)}>+ Wohnung anlegen</button>

            {o.wohnungen.length > 0 && <Abschluss b={b} o={o} frei={frei}
              bericht={wennErlaubt(() => pdf(`Rauchmelder-Sammelbericht_${dateiteil(o.strasse)}`, () => sammelbericht(b.firma, o)))}
              liste={() => pdf(`Rauchmelder-Liste_${dateiteil(o.strasse)}`, () => leereListe(b.firma, o))}
              neu={nurBezahlt(() => {
                if (!confirm('Neue Prüfung beginnen? Alle Ergebnisse und Unterschriften dieses Hauses werden geleert. Sichere vorher deine Liste und die PDFs.')) return
                setObjekt(neueRunde(o))
                setMeldung('Neue Prüfung begonnen. Der Bestand ist übernommen, alle Ergebnisse sind leer.')
              })} />}

            <button className="rw-knopf rw-weg" onClick={() => {
              if (!confirm('Dieses Haus mit allen Wohnungen löschen?')) return
              setB(v => ({ ...v, objekte: v.objekte.filter(x => x.id !== o.id) }))
              geheZu('')
            }}>Haus löschen</button>
          </>
        ) : (
          <>
            <h2>Deine Häuser</h2>
            <ul className="rw-liste">
              {b.objekte.map(x => (
                <li key={x.id}>
                  <a href={`#${x.id}`}>
                    <b>{x.strasse || 'Neues Haus'}</b>
                    <small>{[x.ort, `${x.wohnungen.length} Wohnungen`, terminVon(x) && `nächste Inspektion ${datumText(terminVon(x))}`].filter(Boolean).join(' · ')}</small>
                  </a>
                </li>
              ))}
            </ul>
            <button className="rw-knopf rw-haupt" onClick={neuesHaus}>+ Haus anlegen</button>

            <details className="rw-betrieb">
              <summary>Dein Betrieb (steht im Kopf der PDFs)</summary>
              <div className="rw-felder">
                {([['name', 'Firmenname'], ['anschrift', 'Straße und Nr.'], ['ort', 'PLZ und Ort'], ['telefon', 'Telefon'], ['email', 'E-Mail'], ['pruefer', 'Prüfer (Vorschlag)']] as const).map(([k, label]) => (
                  <Eingabe key={k} label={label} wert={b.firma[k]} setze={v => setB(x => ({ ...x, firma: { ...x.firma, [k]: v } }))} />
                ))}
              </div>
              <p className="rw-logo">
                {b.firma.logo && <img src={b.firma.logo} alt="Dein Logo" />}
                {frei ? (
                  <label className="rw-knopf">Logo wählen<input type="file" accept="image/png,image/jpeg" hidden onChange={async e => {
                    const datei = e.target.files?.[0]
                    if (!datei) return
                    try { const logo = await kleinesBild(datei); setB(x => ({ ...x, firma: { ...x.firma, logo } })) }
                    catch { setMeldung('Dieses Bild konnte nicht gelesen werden.') }
                  }} /></label>
                ) : <button className="rw-knopf" onClick={() => setKaufen(true)}>Eigenes Logo (mit Freischaltung)</button>}
                {b.firma.logo && <button className="rw-knopf" onClick={() => setB(x => ({ ...x, firma: { ...x.firma, logo: '' } }))}>Logo entfernen</button>}
              </p>
            </details>
          </>
        )}

        <section className="rw-sichern">
          <p><strong>Sichere deine Liste als Datei, sonst ist sie beim Löschen der Browserdaten weg.</strong> Deine Eingaben bleiben auf diesem Gerät und werden nicht an uns geschickt.</p>
          <div className="rw-knoepfe">
            <button className="rw-knopf" onClick={sichern}>Liste als Datei sichern</button>
            <label className="rw-knopf">Gesicherte Liste laden<input type="file" accept=".json,application/json" hidden onChange={e => {
              const datei = e.target.files?.[0]
              if (datei) laden(datei)
              e.target.value = ''
            }} /></label>
            {frei ? <span>Freigeschaltet ✓</span> : <button className="rw-knopf" onClick={() => setKaufen(true)}>Freischalten für {PREIS_TEXT}</button>}
          </div>
        </section>
      </div>

      {kaufen && (
        <div className="rw-schirm" onClick={() => setKaufen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Freischalten" onClick={e => e.stopPropagation()}>
            <h2>Alles freischalten</h2>
            <p>Gratis sind {GRATIS.objekte} Haus mit bis zu {GRATIS.wohnungen} Wohnungen und vollständigem PDF. Mit der Freischaltung:</p>
            <ul>
              <li>beliebig viele Häuser, Wohnungen und Melder</li>
              <li>eigenes Logo im PDF</li>
              <li>Unterschrift direkt am Handy</li>
              <li>neue Prüfung aus dem Vorjahr mit einem Knopf</li>
            </ul>
            <p className="rw-preis">{PREIS_TEXT} <small>einmalig inkl. MwSt., kein Abo</small></p>
            <button className="rw-knopf rw-haupt" onClick={zahlen} disabled={laeuft}>{laeuft ? 'Weiterleitung...' : 'Jetzt freischalten →'}</button>
            <button className="rw-knopf" onClick={() => setKaufen(false)}>Zurück</button>
            <p><small>Sichere Zahlung via Stripe. Die Freischaltung steckt in diesem Browser und in deiner gesicherten Datei.</small></p>
          </div>
        </div>
      )}

      {!o && children}
    </div>
  )
}

/** Sammelbericht, Liste, Termin und neue Prüfung eines Hauses */
function Abschluss({ b, o, frei, bericht, liste, neu }: { b: Bestand; o: Objekt; frei: boolean; bericht: () => void; liste: () => void; neu: () => void }) {
  const s = summe(o)
  const termin = terminVon(o)
  return (
    <>
      <h3>Stand</h3>
      <p className="rw-stand">
        {s.geprueft} von {s.wohnungen} Wohnungen geprüft, {s.keinZugang} ohne Zugang.<br />
        {s.melder} Melder: {s.ok} in Ordnung, {s.mangel} mit Mangel, {s.offen} nicht geprüft.
        {s.tausch.length > 0 && <><br />{s.tausch.length} Melder {s.tausch.length === 1 ? 'muss' : 'müssen'} in den nächsten 12 Monaten getauscht werden oder {s.tausch.length === 1 ? 'ist' : 'sind'} überfällig.</>}
      </p>
      <div className="rw-knoepfe">
        <button className="rw-knopf rw-haupt" onClick={bericht}>↓ Sammelbericht als PDF</button>
        <button className="rw-knopf" onClick={liste}>↓ Leere Liste zum Ausdrucken</button>
        {termin && <button className="rw-knopf" onClick={() => speichere(`Rauchmelder-Termin_${termin}.ics`, kalender(o, termin), 'text/calendar')}>↓ Termin {datumText(termin)} für den Kalender</button>}
        <button className="rw-knopf" onClick={neu}>Neue Prüfung beginnen{frei ? '' : ' (mit Freischaltung)'}</button>
      </div>
    </>
  )
}

function WohnungAnsicht({ b, o, w, setze, frei, nurBezahlt, merkePruefer, drucke }: {
  b: Bestand; o: Objekt; w: Wohnung; setze: (w: Wohnung) => void; frei: boolean
  nurBezahlt: () => void; merkePruefer: (name: string) => void; drucke: () => void
}) {
  // Neue Wohnungen beginnen beim Bestand, bekannte gleich beim Rundgang
  const [rundgang, setRundgang] = useState(() => w.melder.every(m => m.raum))
  const p = w.pruefung
  const setP = (teil: Partial<Pruefung>) => setze({ ...w, pruefung: { ...p, ...teil } })
  const setMelder = (m: Melder) => setze({ ...w, melder: w.melder.map(x => (x.id === m.id ? m : x)) })
  const check = (m: Melder) => p.checks[m.id] ?? neuerCheck()
  /** Beim ersten Abhaken werden Datum und Prüfer vorgeschlagen */
  const setCheck = (m: Melder, teil: Partial<Check>) =>
    setP({ datum: p.datum || heute(), pruefer: p.pruefer || b.firma.pruefer, checks: { ...p.checks, [m.id]: { ...check(m), ...teil } } })
  const maengel = maengelVon(w)
  const index = o.wohnungen.findIndex(x => x.id === w.id)
  const naechste = o.wohnungen[index + 1]

  return (
    <>
      <a className="rw-zurueck" href={`#${o.id}`}>← {o.strasse || 'Haus'}</a>
      <h2>{w.bezeichnung || 'Neue Wohnung'}</h2>
      <div className="rw-reiter">
        <button aria-pressed={!rundgang} onClick={() => setRundgang(false)}>1. Melder</button>
        <button aria-pressed={rundgang} onClick={() => setRundgang(true)}>2. Rundgang</button>
      </div>

      {!rundgang ? (
        <>
          <div className="rw-felder">
            <Eingabe label="Bezeichnung *" platz="z. B. 2. OG links" wert={w.bezeichnung} setze={v => setze({ ...w, bezeichnung: v })} />
            <Eingabe label="Bewohner" wert={w.bewohner} setze={v => setze({ ...w, bewohner: v })} />
          </div>
          {w.melder.map((m, i) => (
            <fieldset key={m.id} className="rw-karte">
              <legend>Melder {i + 1}</legend>
              <div className="rw-felder">
                <Eingabe label="Raum *" platz="z. B. Flur" wert={m.raum} setze={v => setMelder({ ...m, raum: v })} />
                <Eingabe label="Hersteller und Typ" wert={m.typ} setze={v => setMelder({ ...m, typ: v })} />
                <Eingabe label="Seriennummer" wert={m.serie} setze={v => setMelder({ ...m, serie: v })} />
                <Eingabe label="Inbetriebnahme" art="date" wert={m.inbetrieb} setze={v => setMelder({ ...m, inbetrieb: v })} />
                <Eingabe label="Tausch spätestens" art="date" wert={stand(m).tauschBis} setze={v => setMelder({ ...m, tausch: v })} />
                <Wahl label="Bauweise" wert={m.bauweise} liste={BAUWEISE} setze={v => setMelder({ ...m, bauweise: v as Melder['bauweise'] })} />
              </div>
              <button className="rw-knopf" onClick={() => confirm(`Melder ${i + 1} entfernen?`) && setze({ ...w, melder: w.melder.filter(x => x.id !== m.id) })}>Melder entfernen</button>
            </fieldset>
          ))}
          <div className="rw-knoepfe">
            <button className="rw-knopf" onClick={() => setze({ ...w, melder: [...w.melder, neuerMelder()] })}>+ Melder hinzufügen</button>
            <button className="rw-knopf rw-haupt" onClick={() => { setRundgang(true); window.scrollTo(0, 0) }}>Zum Rundgang →</button>
          </div>
        </>
      ) : (
        <>
          <div className="rw-felder">
            <Eingabe label="Datum *" art="date" wert={p.datum} setze={v => setP({ datum: v })} />
            <Eingabe label="Prüfer *" wert={p.pruefer} setze={v => { setP({ pruefer: v }); merkePruefer(v) }} />
          </div>
          <Knoepfe titel="Zugang *" liste={ZUGANG} wert={p.zugang} setze={v => setP({ zugang: v as Pruefung['zugang'], datum: p.datum || heute(), pruefer: p.pruefer || b.firma.pruefer })} />
          {p.zugang === 'teil' && <Eingabe label="Welche Räume waren nicht zugänglich?" wert={p.raeume} setze={v => setP({ raeume: v })} />}

          {keinZugang(p) ? (
            <p className="rw-hinweis">Ohne Zugang zählt diese Wohnung nicht als geprüft. Ihre Melder erscheinen im PDF als „nicht geprüft“.</p>
          ) : (
            <>
              <p className="rw-hinweis">Nur die Testtaste benutzen, wenn der Hersteller kein Prüfgas erlaubt. Maßgeblich sind die Anleitung des Herstellers und das Landesrecht.</p>
              {w.melder.map((m, i) => {
                const c = check(m)
                const status = melderStatus(w, m)
                return (
                  <fieldset key={m.id} className={`rw-karte rw-${status}`}>
                    <legend>Melder {i + 1}: {m.raum || 'ohne Raum'} · {status === 'ok' ? 'in Ordnung' : status === 'mangel' ? 'Mangel' : 'offen'}</legend>
                    <button className="rw-knopf" onClick={() => setCheck(m, { punkte: PUNKTE.map((_, n) => c.punkte[n] || 'ok') })}>Offene Punkte: in Ordnung</button>
                    {PUNKTE.map((punkt, n) => (
                      <Knoepfe key={punkt} titel={`${n + 1}. ${punkt}`} liste={ERGEBNIS} wert={c.punkte[n]}
                        setze={v => setCheck(m, { punkte: c.punkte.map((alt, k) => (k === n ? v as Check['punkte'][number] : alt)) })} />
                    ))}
                    <Haken label="Melder getauscht" wert={c.getauscht} setze={v => setCheck(m, { getauscht: v })} />
                    {c.getauscht && (
                      <div className="rw-felder">
                        <Eingabe label="Neue Seriennummer" wert={c.neueSerie} setze={v => setCheck(m, { neueSerie: v })} />
                        <Eingabe label="Neue Inbetriebnahme" art="date" wert={c.neuesDatum} setze={v => setCheck(m, { neuesDatum: v })} />
                      </div>
                    )}
                    <Haken label="Batterie gewechselt" wert={c.batterie} setze={v => setCheck(m, { batterie: v })} />
                    <Eingabe label="Bemerkung" wert={c.bemerkung} setze={v => setCheck(m, { bemerkung: v })} />
                    {status === 'mangel' && (
                      <div className="rw-felder">
                        <Eingabe label="Maßnahme" wert={c.massnahme} setze={v => setCheck(m, { massnahme: v })} />
                        <Eingabe label="Frist" art="date" wert={c.frist} setze={v => setCheck(m, { frist: v })} />
                      </div>
                    )}
                  </fieldset>
                )
              })}
              <Knoepfe titel="Raumnutzung geändert?" liste={{ ja: 'ja', nein: 'nein' }} wert={p.nutzung} setze={v => setP({ nutzung: v as Pruefung['nutzung'] })} />
              <Knoepfe titel="In allen vorgesehenen Räumen ein Melder?" liste={JA_NEIN} wert={p.alleRaeume} setze={v => setP({ alleRaeume: v as Pruefung['alleRaeume'] })} />
              <p className="rw-hinweis">Welche Räume Pflicht sind, regelt das Landesrecht. Das Werkzeug entscheidet das nicht.</p>
              <Eingabe label="Weitere Mängel" lang wert={p.maengel} setze={v => setP({ maengel: v })} />
              {maengel.length > 0 && <p className="rw-hinweis">Mangel gleich behoben? <a href="/handwerk/elektro-regiezettel">Zusatzarbeit als Regiezettel aufschreiben</a></p>}
            </>
          )}

          <Knoepfe titel="Gesamtergebnis" liste={GESAMT} wert={p.gesamt} setze={v => setP({ gesamt: v as Pruefung['gesamt'] })} />
          {p.gesamt === 'ja' && (maengel.length > 0 || keinZugang(p)) && (
            <p role="alert" className="rw-meldung">{keinZugang(p) ? 'Ohne Zugang wurde nichts geprüft. Bitte „Bestanden“ nicht wählen.' : `Achtung: ${maengel.length === 1 ? 'Ein Mangel ist' : `${maengel.length} Mängel sind`} offen, aber „Bestanden“ gewählt.`}</p>
          )}
          <Eingabe label="Nächste Inspektion" art="date" wert={naechsterTermin(w)} setze={v => setP({ naechste: v })} />
          {ohneVorschlag(w) && <p className="rw-hinweis">Bei Bauweise B oder C gelten andere Abstände. Bitte den Termin nach der Anleitung des Herstellers eintragen.</p>}

          {frei ? (
            <>
              <Unterschrift titel="Unterschrift Prüfer" wert={p.signPruefer} setze={v => setP({ signPruefer: v })} />
              {!p.nichtAngetroffen && <Unterschrift titel="Unterschrift Bewohner (freiwillig)" wert={p.signBewohner} setze={v => setP({ signBewohner: v })} />}
            </>
          ) : (
            <button className="rw-knopf" onClick={nurBezahlt}>Am Handy unterschreiben (mit Freischaltung)</button>
          )}
          <Haken label="Bewohner nicht angetroffen" wert={p.nichtAngetroffen} setze={v => setP({ nichtAngetroffen: v })} />

          <div className="rw-knoepfe">
            <button className="rw-knopf rw-haupt" onClick={drucke}>↓ Protokoll als PDF</button>
            {naechste
              ? <a className="rw-knopf" href={`#${o.id}/${naechste.id}`}>Nächste Wohnung: {naechste.bezeichnung || 'ohne Bezeichnung'} →</a>
              : <a className="rw-knopf" href={`#${o.id}`}>Zum Haus (Sammelbericht) →</a>}
          </div>
        </>
      )}
    </>
  )
}

function Eingabe({ label, wert, setze, art = 'text', platz, lang }: { label: string; wert: string; setze: (v: string) => void; art?: 'text' | 'date'; platz?: string; lang?: boolean }) {
  const id = useId()
  const alles = { id, value: wert, placeholder: platz, maxLength: lang ? 2000 : 300, onChange: (e: { target: { value: string } }) => setze(e.target.value) }
  return (
    <div className="rw-feld">
      <label htmlFor={id}>{label}</label>
      {lang ? <textarea rows={3} {...alles} /> : <input type={art} {...alles} />}
    </div>
  )
}

function Wahl({ label, wert, liste, setze }: { label: string; wert: string; liste: Record<string, string>; setze: (v: string) => void }) {
  const id = useId()
  return (
    <div className="rw-feld">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={wert} onChange={e => setze(e.target.value)}>
        {Object.entries(liste).map(([k, text]) => <option key={k} value={k}>{text}</option>)}
      </select>
    </div>
  )
}

/** Große Knöpfe statt Auswahlliste, gut mit dem Daumen zu treffen. Nochmal tippen leert die Wahl. */
function Knoepfe({ titel, liste, wert, setze }: { titel: string; liste: Record<string, string>; wert: string; setze: (v: string) => void }) {
  return (
    <div className="rw-wahl" role="group" aria-label={titel}>
      <span>{titel}</span>
      <div>
        {Object.entries(liste).map(([k, text]) => (
          <button key={k} type="button" data-wert={k} aria-pressed={wert === k} onClick={() => setze(wert === k ? '' : k)}>{text}</button>
        ))}
      </div>
    </div>
  )
}

function Haken({ label, wert, setze }: { label: string; wert: boolean; setze: (v: boolean) => void }) {
  return <label className="rw-haken"><input type="checkbox" checked={wert} onChange={e => setze(e.target.checked)} /> {label}</label>
}
