import { NextRequest, NextResponse } from 'next/server'
import { pruefeKauf } from '../../../../../baukasten/stripe'
import { druckbareDaten } from '../../../../../baukasten/pdf'
import { bereinige } from '../../../../../baukasten/daten'
import { findeWerkzeug } from '../../../../../werkzeuge'

export async function POST(req: NextRequest, { params }: { params: Promise<{ werkzeug: string }> }) {
  const w = findeWerkzeug((await params).werkzeug)
  // Werkzeuge mit Freischaltung erzeugen ihr PDF im Browser
  if (!w || w.freischaltung) return NextResponse.json({ error: 'Dieses Werkzeug gibt es nicht.' }, { status: 404 })
  const body = await req.json().catch(() => null)
  const daten = bereinige(w, body?.formData)
  if (!daten) return NextResponse.json({ error: 'Die Eingaben sind unvollständig.' }, { status: 400 })

  const kauf = await pruefeKauf(w.slug, body?.sessionId)
  if (!kauf.ok) return NextResponse.json({ error: kauf.error }, { status: kauf.status })

  // Die Nummer kommt aus dem Kauf: eine Zahlung gilt für einen Beleg
  const nummer = kauf.auftragNr || daten[w.nummer.feld]
  return new NextResponse(w.pdf(druckbareDaten({ ...daten, [w.nummer.feld]: nummer })), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${w.dateiname}_${nummer.replace(/[^\w-]/g, '_')}.pdf"`,
      'Cache-Control': 'no-store',
    },
  })
}
