// Gemeinsam genutzt von Browser und Server.

/** So lange nach der Zahlung kann das PDF heruntergeladen werden. */
export const GUELTIG_STUNDEN = 48

/** Obergrenze für mehrzeilige Texte, gilt auch im Formular. */
export const LANGTEXT_MAX = 2000

export const BASIS = 'https://flow-gen.ai'
export const pfad = (w: { slug: string }) => `/handwerk/${w.slug}`

export function runde(n: number) { return Math.round(n * 100) / 100 }
export function fmtEur(n: number) {
  return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'
}
/** Zahl mit Komma, ohne unnötige Nullen: 4,5 */
export function fmtZahl(n: number) {
  return n.toLocaleString('de-DE', { maximumFractionDigits: 3 })
}
export const preis = (w: { preisCent: number }) => fmtEur(w.preisCent / 100)
export function heuteText() {
  return new Date().toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' })
}
/** "2027-01-01" wird zu "1. Januar 2027" */
export const standText = (iso: string) =>
  new Date(iso).toLocaleDateString('de-DE', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
