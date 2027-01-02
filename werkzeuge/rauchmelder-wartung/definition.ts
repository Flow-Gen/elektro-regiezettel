import type { Freischalt } from '../../baukasten/typen'
import { pfad, preis } from '../../baukasten/format'

const KERN = { slug: 'rauchmelder-wartung', preisCent: 1900 }
export const PFAD = pfad(KERN)
export const PREIS_TEXT = preis(KERN)

/** Ohne Kauf: so viele Häuser und Wohnungen, mit vollständigem PDF. */
export const GRATIS = { objekte: 1, wohnungen: 2 }

export const definition: Freischalt = {
  ...KERN,
  freischaltung: true,
  status: 'entwurf',
  produktname: 'Rauchmelder-Wartung: dauerhafte Freischaltung',
  kurzname: 'Rauchmelder-Wartungsprotokoll',
  suche: {
    titel: 'Rauchmelder-Wartungsprotokoll für mehrere Wohnungen',
    beschreibung: `Rauchmelder Wohnung für Wohnung am Handy prüfen, Protokoll und Sammelbericht als PDF. Bis 2 Wohnungen gratis, sonst ${PREIS_TEXT} einmalig.`,
    stichworte: 'Rauchmelder Wartungsprotokoll, Wartungsprotokoll Rauchmelder, Rauchmelder Wartung, Rauchwarnmelder Inspektion',
    kurztitel: 'Rauchmelder-Wartungsprotokoll',
    teilen: 'Rauchmelder in mehreren Wohnungen prüfen und als PDF dokumentieren.',
    schema: 'Wartung von Rauchmeldern in mehreren Wohnungen dokumentieren und als PDF exportieren',
  },
}
