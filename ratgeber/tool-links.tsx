import { PFAD } from '../lib/regiezettel'
import { Fuss } from './rahmen'

// Bewusst eine kurze, feste Liste: So landen die Ratgeber-Texte nicht im Programm des Generators.
const AUSWAHL = [
  ['regiezettel-vorlage', 'Kostenlose Regiezettel-Vorlage (PDF)'],
  ['regiezettel-pflichtangaben', 'Was muss in einen Regiezettel?'],
  ['regiezettel-nicht-unterschrieben', 'Regiezettel nicht unterschrieben: Was jetzt?'],
  ['regiearbeiten-abrechnen', 'Regiearbeiten richtig abrechnen'],
  ['elektriker-stundensatz-berechnen', 'Stundensatz als Elektriker berechnen'],
  ['ratgeber', 'Alle Ratgeber ansehen'],
]

/** Abschnitt unter dem Generator. */
export function RatgeberLinks() {
  return (
    <>
      <nav className="tool-ratgeber" aria-label="Ratgeber">
        <h2>Ratgeber für Regiearbeiten</h2>
        <ul>
          {AUSWAHL.map(([slug, text]) => <li key={slug}><a href={`${PFAD}/${slug}`}>{text}</a></li>)}
        </ul>
      </nav>
      <Fuss />
    </>
  )
}
