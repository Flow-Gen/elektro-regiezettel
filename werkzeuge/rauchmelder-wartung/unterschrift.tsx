'use client'

import { useRef, useState, type PointerEvent } from 'react'

/** Feld zum Unterschreiben mit dem Finger. Gespeichert wird ein kleines Bild. */
export function Unterschrift({ titel, wert, setze }: { titel: string; wert: string; setze: (bild: string) => void }) {
  const flaeche = useRef<HTMLCanvasElement>(null)
  const zeichnet = useRef(false)
  const [offen, setOffen] = useState(false)

  const punkt = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return [(e.clientX - r.left) * (600 / r.width), (e.clientY - r.top) * (200 / r.height)] as const
  }
  const start = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    zeichnet.current = true
    const c = e.currentTarget.getContext('2d')!
    c.lineWidth = 3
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

  return (
    <div className="rw-unterschrift">
      <span>{titel}</span>
      {wert && <img src={wert} alt={titel} />}
      {offen && (
        <canvas ref={flaeche} width={600} height={200} aria-label={`${titel} zeichnen`}
          onPointerDown={start} onPointerMove={zug} onPointerUp={() => (zeichnet.current = false)} />
      )}
      <div className="rw-knoepfe">
        {offen ? (
          <>
            <button type="button" className="rw-knopf rw-haupt" onClick={() => { setze(flaeche.current!.toDataURL('image/png')); setOffen(false) }}>Übernehmen</button>
            <button type="button" className="rw-knopf" onClick={() => setOffen(false)}>Abbrechen</button>
          </>
        ) : (
          <>
            <button type="button" className="rw-knopf" onClick={() => setOffen(true)}>{wert ? 'Neu unterschreiben' : 'Unterschreiben'}</button>
            {wert && <button type="button" className="rw-knopf" onClick={() => setze('')}>Löschen</button>}
          </>
        )}
      </div>
    </div>
  )
}
