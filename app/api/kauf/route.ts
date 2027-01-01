import { NextRequest, NextResponse } from 'next/server'
import { pruefeKauf } from '../../../lib/stripe'

export async function GET(req: NextRequest) {
  const kauf = await pruefeKauf(req.nextUrl.searchParams.get('session_id'))
  const headers = { 'Cache-Control': 'no-store' }
  return kauf.ok
    ? NextResponse.json({ auftragNr: kauf.auftragNr }, { headers })
    : NextResponse.json({ error: kauf.error }, { status: kauf.status, headers })
}
