import type { Metadata } from 'next'
import { PFAD } from '../../lib/regiezettel'
import { RATGEBER } from '../../ratgeber'
import { Rahmen } from '../../ratgeber/rahmen'

const url = `https://flow-gen.ai${PFAD}/ratgeber`
const titel = 'Ratgeber Regiearbeiten für Elektriker'
const beschreibung = 'Regiezettel, Stundensatz, Anfahrt, Material und Rechnung: verständliche Antworten für Elektriker, mit Quellen, Rechnern und kostenloser Vorlage.'

export const metadata: Metadata = {
  title: titel,
  description: beschreibung,
  keywords: null,
  alternates: { canonical: url },
  openGraph: { title: titel, description: beschreibung, url, siteName: 'flow-gen.ai', locale: 'de_DE', type: 'website' },
}

export default function Uebersicht() {
  return (
    <Rahmen>
      <h1>{titel}</h1>
      <p>Hier findest du Antworten auf Fragen, die bei Arbeiten nach Stunden immer wieder auftauchen.</p>
      <ul className="liste">
        {RATGEBER.map(r => (
          <li key={r.slug}>
            <a href={`${PFAD}/${r.slug}`}>{r.ueberschrift}</a>
            <p>{r.beschreibung}</p>
          </li>
        ))}
      </ul>
    </Rahmen>
  )
}
