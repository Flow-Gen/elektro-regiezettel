import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '../../../../../baukasten/stripe'
import { bereinige } from '../../../../../baukasten/daten'
import { BASIS, pfad } from '../../../../../baukasten/format'
import { findeWerkzeug } from '../../../../../werkzeuge'

// Nach der Zahlung muss der Kunde auf derselben Adresse landen, auf der er seine
// Eingaben gemacht hat, denn die liegen im Browser je Adresse getrennt.
const ERLAUBT = [
  /^https:\/\/(www\.)?flow-gen\.ai$/,
  /^https:\/\/elektro-regiezettel(-[a-z0-9-]+-flow-gen-6457s-projects)?\.vercel\.app$/,
  /^http:\/\/localhost:\d+$/,
]

export async function POST(req: NextRequest, { params }: { params: Promise<{ werkzeug: string }> }) {
  const w = findeWerkzeug((await params).werkzeug)
  if (!w) return NextResponse.json({ error: 'Dieses Werkzeug gibt es nicht.' }, { status: 404 })
  try {
    // Bei einer Freischaltung schickt der Browser keine Daten mit
    let metadata: Record<string, string> = { niche_id: w.slug }
    if (!w.freischaltung) {
      const body = await req.json().catch(() => null)
      const daten: any = bereinige(w, body?.formData)
      if (!daten) return NextResponse.json({ error: 'Die Eingaben sind unvollständig.' }, { status: 400 })
      metadata = { ...metadata, firma: daten.firmaName ?? '', auftragNr: daten[w.nummer.feld] }
    }

    const origin = req.headers.get('origin') ?? ''
    const start = (ERLAUBT.some(r => r.test(origin)) ? origin : BASIS) + pfad(w)

    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'eur',
            unit_amount: w.preisCent,
            product_data: { name: w.produktname },
          },
          quantity: 1,
        },
      ],
      success_url: `${start}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${start}?cancelled=true`,
      locale: 'de',
      payment_method_types: ['card', 'paypal', 'klarna'],
      metadata,
    })

    if (!session.url) throw new Error('Keine Checkout-URL erhalten')
    return NextResponse.json({ url: session.url })
  } catch (err: any) {
    console.error('[CHECKOUT ERROR]', err)
    return NextResponse.json({ error: 'Die Zahlung konnte nicht gestartet werden.' }, { status: 500 })
  }
}
