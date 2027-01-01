import { BASIS, pfad } from './format'
import type { Werkzeug } from './typen'
import { WERKZEUGE } from '../werkzeuge'

/** Seiten der Homepage (Repo flow-gen-homepage), die Google kennen soll. Werkzeuge kommen von selbst dazu. */
const HOMEPAGE = ['/', '/immobilien-ki-agent', '/conversion-rechner']

type Eintrag = { url: string; stand?: string }

export const seitenVon = (w: Werkzeug): Eintrag[] => {
  const stand = w.ratgeber?.stand
  const start = BASIS + pfad(w)
  return [
    { url: start, stand },
    ...(w.ratgeber ? [{ url: `${start}/ratgeber`, stand }] : []),
    ...(w.ratgeber?.seiten ?? []).map(s => ({ url: `${start}/${s.slug}`, stand })),
  ]
}

/** Alles unter flow-gen.ai. Entwürfe gehören nie hinein, auch nicht in der Vorschau. */
export const alleSeiten = (): Eintrag[] => [
  ...HOMEPAGE.map(p => ({ url: BASIS + p })),
  ...WERKZEUGE.filter(w => w.status === 'live').flatMap(seitenVon),
]

export function sitemapAntwort(seiten: Eintrag[]) {
  const zeilen = seiten.map(({ url, stand }) =>
    `<url>\n<loc>${url}</loc>\n${stand ? `<lastmod>${stand}</lastmod>\n` : ''}</url>`)
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${zeilen.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  )
}
