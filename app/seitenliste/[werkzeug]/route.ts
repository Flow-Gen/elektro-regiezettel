import { seitenVon, sitemapAntwort } from '../../../baukasten/sitemap'
import { WERKZEUGE, findeWerkzeug } from '../../../werkzeuge'

// Sitemap nur für ein Werkzeug, öffentlich unter /handwerk/<werkzeug>/sitemap.xml (siehe next.config.js).
// Der Umweg ist nötig: Einen Ordner [werkzeug]/sitemap.xml findet Vercel nicht, lokal fällt das nicht auf.
// Die des Regiezettels ist bei Google eingereicht und muss erreichbar bleiben.
export const dynamic = 'force-static'
export const dynamicParams = false
export const generateStaticParams = () => WERKZEUGE.map(w => ({ werkzeug: w.slug }))

export async function GET(_: Request, { params }: { params: Promise<{ werkzeug: string }> }) {
  const w = findeWerkzeug((await params).werkzeug)
  return w ? sitemapAntwort(seitenVon(w)) : new Response('Nicht gefunden', { status: 404 })
}
