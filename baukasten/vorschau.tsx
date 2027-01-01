'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Zeigt das PDF vor dem Kauf als Bild, Seite für Seite. Handys zeigen PDFs nicht in der Seite an,
 * deshalb zeichnet pdf.js sie selbst. Der Server liefert dafür eine Fassung mit "VORSCHAU" quer darüber.
 */
export function Vorschau({ adresse, daten, titel, knopf, schliessen, kaufen }: {
  adresse: string; daten: object; titel: string; knopf: string; schliessen: () => void; kaufen: () => void
}) {
  const seiten = useRef<HTMLDivElement>(null)
  const zu = useRef(schliessen)
  zu.current = schliessen
  const [status, setStatus] = useState('Vorschau wird erstellt...')

  // Die Zurück-Taste am Handy schließt die Vorschau, statt die Seite zu verlassen
  useEffect(() => {
    if (!window.history.state?.vorschau) window.history.pushState({ ...window.history.state, vorschau: true }, '')
    const zurueck = () => zu.current()
    const taste = (e: KeyboardEvent) => e.key === 'Escape' && window.history.back()
    window.addEventListener('popstate', zurueck)
    window.addEventListener('keydown', taste)
    const vorher = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('popstate', zurueck)
      window.removeEventListener('keydown', taste)
      document.body.style.overflow = vorher
    }
  }, [])

  useEffect(() => {
    let abgebrochen = false
    ;(async () => {
      const res = await fetch(adresse, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ formData: daten }) })
      if (!res.ok) throw new Error()
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).toString()
      const pdf = await pdfjs.getDocument({ data: await res.arrayBuffer() }).promise
      const bilder: HTMLCanvasElement[] = []
      for (let n = 1; n <= pdf.numPages; n++) {
        const seite = await pdf.getPage(n)
        const viewport = seite.getViewport({ scale: 2.5 })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        canvas.setAttribute('aria-label', `Vorschau Seite ${n}`)
        await seite.render({ canvas, viewport }).promise
        bilder.push(canvas)
      }
      if (abgebrochen) return
      seiten.current?.replaceChildren(...bilder)
      setStatus('')
    })().catch(() => !abgebrochen && setStatus('Die Vorschau konnte nicht erstellt werden. Bitte schließen und noch einmal versuchen.'))
    return () => { abgebrochen = true }
  // Zeigt den Stand beim Öffnen
  }, [])

  return (
    <div className="tool-vorschau" role="dialog" aria-modal="true" aria-label="Vorschau">
      <div className="tool-vorschau-kopf">
        <strong>Vorschau: {titel}</strong>
        <button type="button" onClick={() => window.history.back()}>Schließen ×</button>
      </div>
      <div className="tool-vorschau-blatt">
        {status && <p role="status">{status}</p>}
        <div ref={seiten} />
      </div>
      <div className="tool-vorschau-fuss">
        <button type="button" onClick={kaufen}>{knopf}</button>
      </div>
    </div>
  )
}
