import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '../../../lib/stripe'
import { PFAD, PREIS_CENT, bereinigeDaten } from '../../../lib/regiezettel'

// Nach der Zahlung muss der Kunde auf derselben Adresse landen, auf der er seine
// Eingaben gemacht hat, denn die liegen im Browser je Adresse getrennt.
const ERLAUBT = [
  /^https:\/\/(www\.)?flow-gen\.ai$/,
  /^https:\/\/elektro-regiezettel(-[a-z0-9-]+-flow-gen-6457s-projects)?\.vercel\.app$/,
  /^http:\/\/localhost:\d+$/,
]

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const daten = bereinigeDaten(body?.formData)
    if (!daten) return NextResponse.json({ error: 'Die Eingaben sind unvollständig.' }, { status: 400 })

    const origin = req.headers.get('origin') ?? ''
    const start = (ERLAUBT.some(r => r.test(origin)) ? origin : 'https://flow-gen.ai') + PFAD

    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'eur',
            unit_amount: PREIS_CENT,
            product_data: { name: 'Elektro-Regiezettel als PDF' },
          },
          quantity: 1,
        },
      ],
      success_url: `${start}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${start}?cancelled=true`,
      locale: 'de',
      payment_method_types: ['card', 'paypal', 'klarna'],
      metadata: {
        niche_id: 'elektro-regiezettel',
        firma: daten.firmaName,
        auftragNr: daten.auftragNr,
      },
    })

    if (!session.url) throw new Error('Keine Checkout-URL erhalten')
    return NextResponse.json({ url: session.url })
  } catch (err: any) {
    console.error('[CHECKOUT ERROR]', err)
    return NextResponse.json({ error: 'Die Zahlung konnte nicht gestartet werden.' }, { status: 500 })
  }
}
