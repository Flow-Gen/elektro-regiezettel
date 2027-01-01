import Stripe from 'stripe'
import { GUELTIG_STUNDEN } from './format'

let client: Stripe | undefined

/** Erst bei Bedarf anlegen, damit der Build ohne Schlüssel läuft. */
export function getStripe() {
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' })
  return client
}

export type Kaufpruefung =
  | { ok: true; auftragNr: string }
  | { ok: false; status: number; error: string }

/** Fragt bei Stripe nach, ob dieser Kauf zu diesem Werkzeug gehört, bezahlt, nicht erstattet und noch gültig ist. */
export async function pruefeKauf(slug: string, sessionId: unknown, ohneAblauf = false): Promise<Kaufpruefung> {
  const unbekannt = { ok: false as const, status: 404, error: 'Dieser Kauf wurde nicht gefunden.' }
  if (typeof sessionId !== 'string' || !/^cs_[A-Za-z0-9_]{5,200}$/.test(sessionId)) return unbekannt

  let session: Stripe.Checkout.Session
  try {
    session = await getStripe().checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent.latest_charge'],
    })
  } catch (err: any) {
    if (err?.code === 'resource_missing') return unbekannt
    console.error('[KAUF] Stripe-Abfrage fehlgeschlagen:', err?.message)
    return { ok: false, status: 502, error: 'Die Zahlung konnte gerade nicht geprüft werden. Bitte gleich noch einmal versuchen.' }
  }

  if (session.metadata?.niche_id !== slug) return unbekannt
  if (session.payment_status !== 'paid') {
    return { ok: false, status: 402, error: 'Die Zahlung ist noch nicht eingegangen.' }
  }

  const intent = session.payment_intent as Stripe.PaymentIntent | null
  const charge = intent?.latest_charge as Stripe.Charge | null | undefined
  if (charge?.refunded) return { ok: false, status: 403, error: 'Dieser Kauf wurde erstattet.' }

  const bezahltAm = charge?.created ?? session.created
  if (!ohneAblauf && Date.now() / 1000 - bezahltAm > GUELTIG_STUNDEN * 3600) {
    return { ok: false, status: 410, error: `Der Download war ${GUELTIG_STUNDEN} Stunden gültig und ist abgelaufen.` }
  }
  return { ok: true, auftragNr: session.metadata?.auftragNr ?? '' }
}
