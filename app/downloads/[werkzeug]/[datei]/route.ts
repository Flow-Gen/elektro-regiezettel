import { WERKZEUGE } from '../../../../werkzeuge'

// Kostenlose PDF-Dateien der Werkzeuge. Öffentliche Adresse: /handwerk/<werkzeug>/<datei>.pdf (siehe next.config.js)
// Werden einmal beim Bauen erzeugt und danach als fertige Datei ausgeliefert.
export const dynamic = 'force-static'
export const dynamicParams = false
export const generateStaticParams = () =>
  WERKZEUGE.flatMap(w => Object.keys(w.downloads ?? {}).map(datei => ({ werkzeug: w.slug, datei })))

export async function GET(_: Request, { params }: { params: Promise<{ werkzeug: string; datei: string }> }) {
  const { werkzeug, datei } = await params
  const erstelle = WERKZEUGE.find(w => w.slug === werkzeug)?.downloads?.[datei]
  if (!erstelle) return new Response('Nicht gefunden', { status: 404 })
  return new Response(erstelle(), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${datei}"`,
    },
  })
}
