import { NextRequest, NextResponse } from 'next/server'
import { pruefeKauf } from '../../../lib/stripe'
import { erstellePdf } from '../../../lib/pdf'
import { bereinigeDaten } from '../../../lib/regiezettel'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const daten = bereinigeDaten(body?.formData)
  if (!daten) return NextResponse.json({ error: 'Die Eingaben sind unvollständig.' }, { status: 400 })

  const kauf = await pruefeKauf(body?.sessionId)
  if (!kauf.ok) return NextResponse.json({ error: kauf.error }, { status: kauf.status })

  // Die Nummer kommt aus dem Kauf: eine Zahlung gilt für einen Regiezettel
  const auftragNr = kauf.auftragNr || daten.auftragNr
  return new NextResponse(erstellePdf({ ...daten, auftragNr }), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="Regiezettel_${auftragNr.replace(/[^\w-]/g, '_')}.pdf"`,
      'Cache-Control': 'no-store',
    },
  })
}
