import { LANGTEXT_MAX } from './format'
import type { Definition, Feld } from './typen'

const text = (v: unknown, laenge = 200) => (typeof v === 'string' ? v.slice(0, laenge) : '')
const zahl = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(v, -1e7), 1e7) : 0
const gleicheArt = (muster: unknown, v: unknown) => (typeof muster === 'number' ? zahl(v) : text(v))

/**
 * Macht aus beliebigen Daten (Browser, Zwischenspeicher) gültige Formulardaten oder null.
 * Welche Felder es gibt und ob sie Text oder Zahl sind, ergibt sich aus der Definition.
 * Felder, die in einem älteren Entwurf noch fehlen, werden leer ergänzt.
 */
export function bereinige<D extends object>(w: Definition<D>, roh: unknown): D | null {
  if (!roh || typeof roh !== 'object') return null
  const r = roh as Record<string, unknown>
  const felder = new Map<string, Feld>()
  const zeilen = new Map<string, Record<string, string | number>>()
  for (const a of w.abschnitte) {
    if ('liste' in a) zeilen.set(a.liste, a.neueZeile)
    else for (const f of a.felder) felder.set(f.feld, f)
  }

  const d: Record<string, unknown> = {}
  for (const [name, start] of Object.entries(w.startwerte)) {
    const wert = r[name]
    const feld = felder.get(name)
    if (Array.isArray(start)) {
      const muster = zeilen.get(name)
      if (!muster || (wert !== undefined && !Array.isArray(wert)) || (wert as unknown[] | undefined)?.length! > 200) return null
      d[name] = ((wert as unknown[]) ?? []).map((z: any, i: number) => ({
        id: text(z?.id) || String(i),
        ...Object.fromEntries(Object.entries(muster).map(([k, m]) => [k, gleicheArt(m, z?.[k])])),
      }))
    } else if (typeof start === 'boolean') {
      d[name] = wert === true
    } else if (feld?.typ === 'datum') {
      const t = text(wert)
      d[name] = /^\d{4}-\d{2}-\d{2}$/.test(t) && !isNaN(Date.parse(t)) ? t : ''
    } else if (feld?.typ === 'unterschrift') {
      d[name] = typeof wert === 'string' && wert.length < 300_000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(wert) ? wert : ''
    } else if (feld?.typ === 'auswahl') {
      d[name] = feld.optionen?.includes(wert as string) ? wert : start
    } else {
      d[name] = feld?.typ === 'langtext' ? text(wert, LANGTEXT_MAX) : gleicheArt(start, wert)
    }
  }
  return d as D
}
