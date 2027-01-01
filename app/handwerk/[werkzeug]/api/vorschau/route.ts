import { NextRequest, NextResponse } from 'next/server'
import { druckbareDaten } from '../../../../../baukasten/pdf'
import { bereinige } from '../../../../../baukasten/daten'
import { findeWerkzeug } from '../../../../../werkzeuge'

/** Kostenlose Ansicht vor dem Kauf: dasselbe PDF, ohne Belegnummer und mit "VORSCHAU" quer darüber. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ werkzeug: string }> }) {
  const w = findeWerkzeug((await params).werkzeug)
  if (!w || w.freischaltung) return NextResponse.json({ error: 'Dieses Werkzeug gibt es nicht.' }, { status: 404 })
  const body = await req.json().catch(() => null)
  const daten = bereinige(w, body?.formData)
  if (!daten) return NextResponse.json({ error: 'Die Eingaben sind unvollständig.' }, { status: 400 })
  return new NextResponse(w.pdf(druckbareDaten({ ...daten, [w.nummer.feld]: 'VORSCHAU' }), true), {
    headers: { 'Content-Type': 'application/pdf', 'Cache-Control': 'no-store' },
  })
}
