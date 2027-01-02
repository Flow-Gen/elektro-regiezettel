'use client'

import { useRef, useState, type PointerEvent } from 'react'
import { Fehlt, type Luecke } from './fehlt'

/** Feld zum Unterschreiben mit dem Finger. Gespeichert wird ein kleines Bild. */
export function Unterschrift({ titel, wert, setze, fehlt = [] }: {
  titel: string; wert: string; setze: (bild: string) => void
  /** Wichtige Angaben, die vor der Unterschrift noch fehlen. Wird vor dem Unterschreiben gezeigt. */
  fehlt?: Luecke[]
}) {
  const flaeche = useRef<HTMLCanvasElement>(null)
  const zeichnet = useRef(false)
  const [offen, setOffen] = useState(false)
  const [warnung, setWarnung] = useState(false)
  const oeffne = () => { setWarnung(false); setOffen(true) }

  const punkt = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return [(e.clientX - r.left) * (600 / r.width), (e.clientY - r.top) * (400 / r.height)] as const
  }
  const start = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    zeichnet.current = true
    const c = e.currentTarget.getContext('2d')!
    c.lineWidth = 4
    c.lineCap = c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(...punkt(e))
  }
  const zug = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!zeichnet.current) return
    const c = e.currentTarget.getContext('2d')!
    c.lineTo(...punkt(e))
    c.stroke()
  }

  /** Nur den beschriebenen Teil behalten, damit die Unterschrift im PDF groß genug ist. Leeres Feld zählt nicht. */
  const uebernehmen = () => {
    const c = flaeche.current!
    const { data, width, height } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height)
    let links = width, rechts = -1, oben = height, unten = -1
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (!data[(y * width + x) * 4 + 3]) continue
      links = Math.min(links, x); rechts = Math.max(rechts, x); oben = Math.min(oben, y); unten = Math.max(unten, y)
    }
    if (rechts < 0) return
    const aus = document.createElement('canvas')
    aus.width = rechts - links + 13
    aus.height = unten - oben + 13
    aus.getContext('2d')!.drawImage(c, links - 6, oben - 6, aus.width, aus.height, 0, 0, aus.width, aus.height)
    setze(aus.toDataURL('image/png'))
    setOffen(false)
  }

  return (
    <div className="unterschrift">
      <span>{titel}</span>
      {wert && <img src={wert} alt={titel} />}
      {offen && (
        <canvas ref={flaeche} width={600} height={400} aria-label={`${titel} zeichnen`}
          onPointerDown={start} onPointerMove={zug} onPointerUp={() => (zeichnet.current = false)} />
      )}
      {warnung && (
        <Fehlt luecken={fehlt} titel="Vor der Unterschrift fehlt noch:">
          <button type="button" onClick={oeffne}>Trotzdem unterschreiben</button>
        </Fehlt>
      )}
      <div className="unterschrift-knoepfe">
        {offen ? (
          <>
            <button type="button" className="unterschrift-haupt" onClick={uebernehmen}>Übernehmen</button>
            <button type="button" onClick={() => setOffen(false)}>Abbrechen</button>
          </>
        ) : warnung && fehlt.length ? null : (
          <>
            <button type="button" onClick={() => (fehlt.length ? setWarnung(true) : oeffne())}>{wert ? 'Neu unterschreiben' : 'Unterschreiben'}</button>
            {wert && <button type="button" onClick={() => setze('')}>Löschen</button>}
          </>
        )}
      </div>
    </div>
  )
}
