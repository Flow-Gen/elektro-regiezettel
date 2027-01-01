'use client'

import { useCallback, useEffect, useId, useState, type ReactNode } from 'react'
import { GUELTIG_STUNDEN, LANGTEXT_MAX, pfad, preis } from './format'
import { bereinige } from './daten'
import { Vorschau } from './vorschau'
import { Unterschrift } from './unterschrift'
import { Fehlt, type Luecke } from './fehlt'
import type { Definition, Feld, ListenAbschnitt, Zeile } from './typen'

type Daten = Record<string, any>

function neueNummer(praefix: string) {
  return `${praefix}-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`
}
function heute() {
  return new Date().toLocaleDateString('sv-SE')
}
function speicher(aktion: (s: Storage) => void) {
  try { aktion(localStorage) } catch { /* Speicher gesperrt, z. B. im privaten Modus */ }
}

const S = {
  page: { minHeight: '100vh', background: '#F5F0E8', fontFamily: "'Barlow', sans-serif", color: '#1A1A1A', paddingBottom: '6rem' } as React.CSSProperties,
  topbar: { background: '#1A1A1A', padding: '0.6rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' } as React.CSSProperties,
  topbarLogo: { fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: '1rem', color: '#F5C518', letterSpacing: '0.15em', textTransform: 'uppercase' as const },
  topbarSub: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '0.7rem', color: '#666', letterSpacing: '0.12em', textTransform: 'uppercase' as const },
  hero: { background: '#1A1A1A', padding: '3.5rem 2rem 3rem', borderBottom: '4px solid #F5C518', position: 'relative' as const, overflow: 'hidden' },
  heroInner: { maxWidth: 900, margin: '0 auto', position: 'relative' as const, zIndex: 1 },
  heroEyebrow: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.25em', textTransform: 'uppercase' as const, color: '#F5C518', marginBottom: '0.75rem' },
  heroTitle: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: 'clamp(2.8rem, 6vw, 4.5rem)', fontWeight: 800, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.01em', marginBottom: '1rem' },
  heroSub: { fontSize: '1rem', fontWeight: 300, color: '#999', maxWidth: 540, lineHeight: 1.6, marginBottom: '1.5rem' },
  heroBadges: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap' as const },
  badge: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' as const, padding: '0.3rem 0.7rem', border: '1px solid #333', color: '#999' },
  main: { maxWidth: 900, margin: '0 auto', padding: '2.5rem 1.5rem' },
  section: { marginBottom: '2rem' },
  sectionHead: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase' as const, color: '#999', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #D8D0C4', display: 'flex', alignItems: 'center', gap: '0.5rem' },
  sectionLine: { flex: 1, height: 1, background: '#D8D0C4' },
  tableWrap: { border: '1px solid #D8D0C4', background: '#FFFFFF', overflow: 'hidden' },
  addBtn: { background: 'none', border: '1px dashed #C0B8B0', cursor: 'pointer', color: '#888', fontSize: '0.78rem', fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, padding: '0.6rem 1rem', width: '100%', textAlign: 'left' as const },
  resultPanel: { background: '#1A1A1A', padding: '2rem', position: 'sticky' as const, top: '1rem' },
  resultTitle: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase' as const, color: '#666', marginBottom: '1.25rem' },
  resultRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0.4rem 0', borderBottom: '1px solid #2A2A2A' },
  resultLabel: { fontSize: '0.8rem', color: '#888', fontWeight: 300 },
  resultValue: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '1rem', fontWeight: 600, color: '#CCC', letterSpacing: '0.02em' },
  resultTotal: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '1rem 0 0', marginTop: '0.5rem' },
  resultTotalLabel: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '0.9rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: '#F5C518' },
  resultTotalValue: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '2rem', whiteSpace: 'nowrap' as const, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' },
  btnPrimary: { display: 'block', width: '100%', background: '#F5C518', border: 'none', padding: '1rem', fontFamily: "'Barlow Condensed', sans-serif", fontSize: '1rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#1A1A1A', cursor: 'pointer', marginTop: '1.5rem' },
  btnSecondary: { display: 'block', width: '100%', background: 'none', border: '1px solid #333', padding: '0.75rem', fontFamily: "'Barlow Condensed', sans-serif", fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#666', cursor: 'pointer', marginTop: '0.5rem' },
  priceNote: { textAlign: 'center' as const, fontSize: '0.72rem', color: '#555', marginTop: '0.75rem', lineHeight: 1.5 },
  overlay: { position: 'fixed' as const, inset: 0, background: 'rgba(10,10,10,0.85)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' },
  modal: { background: '#1A1A1A', border: '1px solid #333', maxWidth: 460, width: '100%', maxHeight: '100%', overflowY: 'auto', padding: '2rem' } as React.CSSProperties,
  modalZu: { float: 'right', width: 44, height: 44, margin: '-1rem -1rem 0 0', background: 'none', border: 0, color: '#CCC', fontSize: '2rem', cursor: 'pointer' } as React.CSSProperties,
  modalAccent: { width: '3rem', height: '3px', background: '#F5C518', marginBottom: '1.5rem' },
  modalTitle: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '1.8rem', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.1, marginBottom: '0.75rem' },
  modalSub: { fontSize: '0.85rem', color: '#888', lineHeight: 1.6, marginBottom: '1.5rem' },
  checkList: { listStyle: 'none', padding: 0, margin: '0 0 2rem', display: 'flex', flexDirection: 'column' as const, gap: '0.5rem' },
  checkItem: { display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.82rem', color: '#CCC' },
  checkMark: { color: '#F5C518', fontWeight: 700, fontSize: '0.9rem', flexShrink: 0, marginTop: '0.05rem' },
  modalPrice: { fontFamily: "'Barlow Condensed', sans-serif", fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: '#555', marginBottom: '0.5rem' },
}

/** Die Seite eines Werkzeugs: Kopf, Formular, Ergebnis, Kauf und Download. Alles Eigene steht in der Definition. */
export function Generator({ def, children }: { def: Definition; children?: ReactNode }) {
  const PFAD = pfad(def)
  const PREIS = preis(def)
  // Zwischenspeicher im Browser des Kunden, damit beim Bezahlen nichts verloren geht.
  // Alle Werkzeuge liegen auf derselben Domain, deshalb hat jedes seinen eigenen.
  const ENTWURF = `${def.speicher ?? def.slug}_entwurf`
  const KAUF = `${def.speicher ?? def.slug}_kauf`
  const nummernFeld = def.nummer.feld

  const [data, setData]                       = useState<Daten>(def.startwerte)
  const [vorschau, setVorschau]               = useState(false)
  const [showPaywall, setShowPaywall]         = useState(false)
  const [loadingPDF, setLoadingPDF]           = useState(false)
  const [loadingCheckout, setLoadingCheckout] = useState(false)
  const [paid, setPaid]                       = useState(false)
  const [kaufId, setKaufId]                   = useState('')
  const [meldung, setMeldung]                 = useState('')
  const [geladen, setGeladen]                 = useState(false)

  const neuerBeleg = (): Daten => ({
    [nummernFeld]: neueNummer(def.nummer.praefix),
    ...(def.datumHeute && { [def.datumHeute]: heute() }),
  })

  useEffect(() => {
    setData(prev => ({ ...prev, ...neuerBeleg() }))

    const params = new URLSearchParams(window.location.search)
    const ausUrl = params.get('session_id')
    let gespeichert: string | null = null
    let entwurf: Daten | null = null
    speicher(s => {
      gespeichert = s.getItem(KAUF)
      entwurf = bereinige(def, JSON.parse(s.getItem(ENTWURF) || 'null'))
    })
    const id = ausUrl || gespeichert

    // Der letzte Stand kommt immer zurück, auch wenn das Handy die Seite neu geladen hat
    if (entwurf) setData(entwurf)
    setGeladen(true)
    if (ausUrl || params.has('cancelled')) {
      window.history.replaceState(null, '', window.location.pathname)
    }
    if (!id) return
    if (ausUrl) speicher(s => s.setItem(KAUF, ausUrl))

    // Ob bezahlt wurde, entscheidet allein der Server bei Stripe
    fetch(`${PFAD}/api/kauf?session_id=${encodeURIComponent(id)}`)
      .then(async res => {
        const json = await res.json()
        if (res.ok) {
          setKaufId(id)
          setPaid(true)
          setData(prev => ({ ...prev, [nummernFeld]: json.auftragNr || prev[nummernFeld] }))
          return
        }
        if (ausUrl) setMeldung(json.error)
        // Abgelaufen oder ungültig: vergessen. Bei Störungen oder ausstehender Zahlung behalten.
        if (res.status < 500 && res.status !== 402) {
          speicher(s => s.removeItem(KAUF))
          setData(prev => ({ ...prev, [nummernFeld]: neueNummer(def.nummer.praefix) }))
        }
      })
      .catch(() => setMeldung('Die Zahlung konnte gerade nicht geprüft werden. Bitte die Seite neu laden.'))
  // Nur einmal beim Öffnen der Seite
  }, [])

  useEffect(() => {
    if (geladen) speicher(s => s.setItem(ENTWURF, JSON.stringify(data)))
  }, [data, geladen])

  const set = useCallback((feld: string, wert: unknown) => {
    setData(prev => ({ ...prev, [feld]: wert }))
  }, [])

  const handleCheckout = async () => {
    setLoadingCheckout(true)
    speicher(s => s.setItem(ENTWURF, JSON.stringify(data)))
    try {
      const res = await fetch(`${PFAD}/api/create-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData: data }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || `HTTP ${res.status}`)
      }

      const json = await res.json()
      if (json.url) {
        window.location.href = json.url
      } else {
        throw new Error('Keine Checkout-URL erhalten')
      }
    } catch (e: any) {
      console.error('[CHECKOUT]', e)
      alert(`Fehler beim Checkout: ${e.message}\n\nBitte erneut versuchen.`)
    } finally {
      setLoadingCheckout(false)
    }
  }

  const handlePDFDownload = async () => {
    setLoadingPDF(true)
    setMeldung('')
    try {
      const res = await fetch(`${PFAD}/api/pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: kaufId, formData: data }),
      })
      if (!res.ok) {
        const fehler = await res.json().catch(() => null)
        throw new Error(fehler?.error || 'Das PDF konnte nicht erstellt werden. Bitte erneut versuchen.')
      }
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = `${def.dateiname}_${data[nummernFeld]}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
      speicher(s => s.setItem(ENTWURF, JSON.stringify(data)))
    } catch (e: any) {
      setMeldung(e.message)
    } finally {
      setLoadingPDF(false)
    }
  }

  const handleNeu = () => {
    if (!window.confirm('Neu beginnen? Auftrag, Zeiten, Material und Unterschriften werden geleert.')) return
    speicher(s => { s.removeItem(KAUF); s.removeItem(ENTWURF) })
    setKaufId('')
    setPaid(false)
    setMeldung('')
    setData(prev => ({ ...prev, ...def.beiNeu, ...neuerBeleg() }))
  }

  const ergebnis = def.kalkulation?.(data)
  const gesperrt = !!(def.sperre && data[def.sperre])
  const luecken = def.fehlt?.(data) ?? []

  return (
    <div style={S.page}>

      {vorschau && (
        <Vorschau
          adresse={`${PFAD}/api/vorschau`} daten={data} titel={def.texte.fertig} knopf={`PDF kaufen — ${PREIS}`}
          schliessen={() => setVorschau(false)}
          kaufen={() => { setVorschau(false); setShowPaywall(true) }}
        />
      )}

      {showPaywall && (
        <div style={S.overlay} onClick={() => setShowPaywall(false)}>
          <div style={S.modal} role="dialog" aria-modal="true" aria-label="PDF kaufen" onClick={e => e.stopPropagation()}>
            <button type="button" aria-label="Schließen" style={S.modalZu} onClick={() => setShowPaywall(false)}>×</button>
            <div style={S.modalAccent} />
            <div style={S.modalTitle}><Zeilen texte={def.kauf.titel} /></div>
            <div style={S.modalSub}>{def.kauf.text}</div>
            {luecken.length > 0 && <p style={{ ...S.modalSub, color: '#F5C518' }}>Noch nicht ausgefüllt: {luecken.map(l => l.text).join(', ')}.</p>}
            <ul style={S.checkList}>
              {def.kauf.punkte.map((item, i) => (
                <li key={i} style={S.checkItem}>
                  <span style={S.checkMark}>✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div style={S.modalPrice}>Einmaliger Preis</div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '2.5rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '1.25rem' }}>
              {PREIS}
              <span style={{ fontSize: '1rem', fontWeight: 400, color: '#666', marginLeft: '0.5rem' }}>inkl. MwSt.</span>
            </div>
            <button style={{ ...S.btnPrimary, fontSize: '1rem' }} onClick={handleCheckout} disabled={loadingCheckout}>
              {loadingCheckout ? 'Weiterleitung...' : 'Jetzt kaufen & PDF herunterladen →'}
            </button>
            <button style={S.btnSecondary} onClick={() => setShowPaywall(false)}>
              Zurück zum Rechner
            </button>
            <p style={S.priceNote}>Sichere Zahlung via Stripe · Visa, Mastercard, PayPal, Klarna</p>
          </div>
        </div>
      )}

      <div style={S.topbar}>
        <div style={S.topbarLogo}>flow-gen.ai</div>
        <div style={S.topbarSub}>Werkzeuge für Handwerker</div>
      </div>

      <div style={S.hero}>
        <div style={{ position: 'absolute', right: '5%', top: '50%', transform: 'translateY(-50%)', fontSize: '14rem', fontWeight: 900, color: 'rgba(245,197,24,0.05)', fontFamily: "'Barlow Condensed', sans-serif", lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>{def.kopf.symbol}</div>
        <div style={S.heroInner}>
          <div style={S.heroEyebrow}>{def.kopf.zeile}</div>
          <h1 style={S.heroTitle}><Zeilen texte={def.kopf.titel} /></h1>
          <p style={S.heroSub}>{def.kopf.text}</p>
          <div style={S.heroBadges}>
            {def.kopf.merkmale.map(b => (
              <span key={b} style={S.badge}>{b}</span>
            ))}
          </div>
        </div>
      </div>

      <div style={S.main}>
        <div className="tool-spalten">
          <div>
            {def.abschnitte.filter(a => !a.nurWenn || data[a.nurWenn]).map(a => {
              const zu = gesperrt && !!a.gesperrt
              return (
                <div key={a.titel} style={S.section}>
                  <div style={S.sectionHead}>{a.titel}<div style={S.sectionLine} /></div>
                  {'liste' in a
                    ? <Liste abschnitt={a} daten={data} gesperrt={zu} zeilen={data[a.liste]} setze={z => set(a.liste, z)} />
                    : (
                      <fieldset className="tool-sperre" disabled={zu}>
                        <div className={`tool-felder tool-felder-${a.spalten}`}>
                          {a.felder.map(f => (
                            <Eingabe key={f.feld} feld={f} wert={data[f.feld]} fehlt={f.feld === def.sperre ? luecken : undefined}
                              setze={v => {
                                set(f.feld, v)
                                if (f.datumFeld) set(f.datumFeld, v ? heute() : '')
                              }} />
                          ))}
                        </div>
                      </fieldset>
                    )}
                </div>
              )
            })}
            {gesperrt && <p role="status">Unterschrieben: Die unterschriebenen Angaben sind gesperrt. Zum Ändern die Unterschrift löschen und neu unterschreiben lassen.</p>}
          </div>

          <div>
            <div style={S.resultPanel}>
              <div style={S.resultTitle}>{def.texte.kasten}</div>
              {ergebnis && (
                <>
                  {ergebnis.zeilen.map(([l, v]) => (
                    <div key={l} style={S.resultRow}>
                      <span style={S.resultLabel}>{l}</span>
                      <span style={S.resultValue}>{v}</span>
                    </div>
                  ))}
                  <div style={S.resultTotal}>
                    <span style={S.resultTotalLabel}>{ergebnis.gesamt[0]}</span>
                    <span style={S.resultTotalValue}>{ergebnis.gesamt[1]}</span>
                  </div>
                </>
              )}

              <Fehlt luecken={luecken} titel="Noch nicht ausgefüllt:" />

              {paid ? (
                <>
                  <button style={S.btnPrimary} onClick={handlePDFDownload} disabled={loadingPDF}>
                    {loadingPDF ? 'PDF wird erstellt...' : '↓ PDF herunterladen'}
                  </button>
                  <p style={{ ...S.priceNote, color: '#F5C518', marginTop: '0.5rem' }}>
                    Zahlung bestätigt ✓ Download {GUELTIG_STUNDEN} Stunden möglich
                  </p>
                  <button style={S.btnSecondary} onClick={handleNeu}>
                    {def.texte.neu}
                  </button>
                </>
              ) : (
                <>
                  <button style={S.btnPrimary} onClick={() => setVorschau(true)}>
                    Kostenlose Vorschau
                  </button>
                  <button style={{ ...S.btnSecondary, color: '#BBB' }} onClick={() => setShowPaywall(true)}>
                    PDF kaufen — {PREIS}
                  </button>
                  <p style={S.priceNote}>Vorschau kostenlos · PDF-Export für {PREIS}, einmalig, kein Abo</p>
                  <button style={S.btnSecondary} onClick={handleNeu}>{def.texte.neu}</button>
                </>
              )}
              {meldung && (
                <p role="alert" style={{ ...S.priceNote, color: '#FF9B8A' }}>{meldung}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {children}
    </div>
  )
}

function Zeilen({ texte }: { texte: string[] }) {
  return <>{texte.map((t, i) => <span key={t}>{i > 0 && <br />}{t}</span>)}</>
}

/** Ein Formularfeld. Aussehen und Handy-Ansicht stehen in baukasten.css. */
function Eingabe({ feld: f, wert, setze, fehlt }: { feld: Feld; wert: any; setze: (v: unknown) => void; fehlt?: Luecke[] }) {
  const id = useId()
  const text = { id, value: wert, placeholder: f.platzhalter, onChange: (e: { target: { value: string } }) => setze(e.target.value) }
  const art = f.typ ?? 'text'
  if (art === 'unterschrift') {
    return <div className="tool-breit" data-feld={f.feld}><Unterschrift titel={f.label} wert={wert} setze={setze} fehlt={fehlt} /></div>
  }
  return (
    <div data-feld={f.feld} className={`tool-feld tool-feld-${art}${f.breit || art === 'langtext' || art === 'haken' ? ' tool-breit' : ''}`}>
      <label htmlFor={id}>{f.label}{f.hinweis && <small>{f.hinweis}</small>}</label>
      {art === 'text' && <input {...text} />}
      {art === 'datum' && <input type="date" {...text} />}
      {art === 'langtext' && <textarea rows={4} maxLength={LANGTEXT_MAX} {...text} />}
      {art === 'auswahl' && <select {...text}>{f.optionen?.map(o => <option key={o}>{o}</option>)}</select>}
      {art === 'haken' && <input id={id} type="checkbox" checked={wert} onChange={e => setze(e.target.checked)} />}
      {art === 'zahl' && (
        <input id={id} type="number" inputMode="decimal" step={f.schritt ?? 1} value={wert}
          onChange={e => setze(parseFloat(e.target.value) || 0)} />
      )}
    </div>
  )
}

/** Tabelle mit beliebig vielen Zeilen. Auf dem Handy wird jede Zeile zu einer kleinen Karte. */
function Liste({ abschnitt: a, daten, gesperrt, zeilen, setze }: { abschnitt: ListenAbschnitt; daten: Daten; gesperrt: boolean; zeilen: Zeile[]; setze: (z: Zeile[]) => void }) {
  const spalten = a.spalten.filter(s => !s.nurWenn || daten[s.nurWenn])
  const raster = { '--spalten': [...spalten.map(s => s.breite), '36px'].join(' ') } as React.CSSProperties
  const aendere = (id: string, feld: string, wert: string | number) =>
    setze(zeilen.map(z => (z.id === id ? { ...z, [feld]: wert } : z)))
  return (
    <div style={S.tableWrap} data-feld={a.liste}>
      <div className="tool-zeile tool-zeile-kopf" style={raster}>
        {spalten.map(s => <span key={s.feld} className={s.typ === 'zahl' ? 'rechts' : undefined}>{s.titel}</span>)}
        <span />
      </div>
      {zeilen.map((z, i) => (
        <div key={z.id} className="tool-zeile" style={raster}>
          {spalten.map(s => (
            <label key={s.feld} className={s.typ === 'zahl' ? 'rechts' : s.typ}>
              <span>{s.titel}</span>
              {s.typ === 'zahl'
                ? <input type="number" inputMode="decimal" step={s.schritt} value={z[s.feld]} disabled={gesperrt && !s.nurWenn} onChange={e => aendere(z.id, s.feld, parseFloat(e.target.value) || 0)} />
                : <input type={s.typ === 'zeit' ? 'time' : 'text'} value={z[s.feld]} placeholder={s.platzhalter} disabled={gesperrt && !s.nurWenn} onChange={e => aendere(z.id, s.feld, e.target.value)} />}
            </label>
          ))}
          <button type="button" aria-label={`Zeile ${i + 1} entfernen`} disabled={gesperrt} onClick={() => setze(zeilen.filter(x => x.id !== z.id))}>×</button>
        </div>
      ))}
      {!gesperrt && <button style={S.addBtn} onClick={() => setze([...zeilen, { id: Date.now().toString(), ...a.neueZeile } as Zeile])}>+ {a.hinzufuegen}</button>}
    </div>
  )
}
