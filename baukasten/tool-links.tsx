import { pfad } from './format'
import { Fuss } from './rahmen'
import type { Werkzeug } from './typen'
import { WERKZEUGE } from '../werkzeuge'

/** Unter dem Formular: Ratgeber dieses Werkzeugs, dann die anderen Werkzeuge. */
export function WerkzeugLinks({ w }: { w: Werkzeug }) {
  const andere = WERKZEUGE.filter(x => x.slug !== w.slug)
  return (
    <>
      {w.ratgeber && (
        <nav className="tool-ratgeber" aria-label="Ratgeber">
          <h2>{w.ratgeber.links.titel}</h2>
          <ul>
            {[...w.ratgeber.links.auswahl, ['ratgeber', 'Alle Ratgeber ansehen']].map(([slug, text]) => (
              <li key={slug}><a href={`${pfad(w)}/${slug}`}>{text}</a></li>
            ))}
          </ul>
        </nav>
      )}
      {andere.length > 0 && (
        <nav className="tool-ratgeber" aria-label="Weitere Werkzeuge">
          <h2>Weitere Werkzeuge</h2>
          <ul>{andere.map(x => <li key={x.slug}><a href={pfad(x)}>{x.suche.kurztitel}</a></li>)}</ul>
        </nav>
      )}
      <Fuss />
    </>
  )
}
