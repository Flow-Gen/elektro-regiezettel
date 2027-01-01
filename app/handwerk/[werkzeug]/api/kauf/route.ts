import { NextRequest, NextResponse } from 'next/server'
import { pruefeKauf } from '../../../../../baukasten/stripe'
import { findeWerkzeug } from '../../../../../werkzeuge'

export async function GET(req: NextRequest, { params }: { params: Promise<{ werkzeug: string }> }) {
  const w = findeWerkzeug((await params).werkzeug)
  if (!w) return NextResponse.json({ error: 'Dieses Werkzeug gibt es nicht.' }, { status: 404 })
  const kauf = await pruefeKauf(w.slug, req.nextUrl.searchParams.get('session_id'), w.freischaltung)
  const headers = { 'Cache-Control': 'no-store' }
  return kauf.ok
    ? NextResponse.json({ auftragNr: kauf.auftragNr }, { headers })
    : NextResponse.json({ error: kauf.error }, { status: kauf.status, headers })
}
