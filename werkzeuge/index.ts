import type { Werkzeug } from '../baukasten/typen'
import { werkzeug as elektroRegiezettel } from './elektro-regiezettel'
import { werkzeug as muster } from './muster'
import { werkzeug as rauchmelder } from './rauchmelder-wartung'

/** Neues Werkzeug: Ordner anlegen, hier und in formulare.tsx eintragen. Anleitung: README.md */
const ALLE: Werkzeug[] = [elektroRegiezettel, rauchmelder, muster]

// Entwürfe zeigen wir nur, wenn sicher ist, dass wir nicht auf flow-gen.ai sind. Im Zweifel bleiben sie verborgen.
const ENTWUERFE_ZEIGEN =
  process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV === 'development' || process.env.ENTWUERFE_ZEIGEN === '1'

export const WERKZEUGE = ALLE.filter(w => w.status === 'live' || ENTWUERFE_ZEIGEN)

export const findeWerkzeug = (slug: string) => WERKZEUGE.find(w => w.slug === slug)
export const findeRatgeber = (w: Werkzeug, slug: string) => w.ratgeber?.seiten.find(s => s.slug === slug)
