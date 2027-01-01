import type { RatgeberBereich } from '../../baukasten/typen'
import { PFAD, PREIS_TEXT } from './definition'

// Ab etwa drei Seiten lohnt sich ein Ordner wie bei werkzeuge/elektro-regiezettel/ratgeber.
export const ratgeber: RatgeberBereich = {
  stand: '2027-01-01',
  uebersicht: { titel: 'Ratgeber Muster', beschreibung: 'Muster für die Ratgeber-Übersicht.', einleitung: 'Hier stehen die Ratgeber des Werkzeugs.' },
  kasten: { titel: 'Muster ausfüllen', text: `Ausfüllen ist kostenlos, das PDF kostet einmalig ${PREIS_TEXT}.`, knopf: 'Zum Muster-Generator' },
  links: { titel: 'Ratgeber', auswahl: [['musterfrage', 'Wie sieht eine Ratgeber-Seite aus?']] },
  seiten: [{
    slug: 'musterfrage',
    titel: 'Wie sieht eine Ratgeber-Seite aus?',
    beschreibung: 'Muster für eine Ratgeber-Seite.',
    ueberschrift: 'Wie sieht eine Ratgeber-Seite aus?',
    kurz: <>Oben steht die kurze Antwort in ein bis zwei Sätzen.</>,
    inhalt: <>
      <h2>Zwischenüberschrift</h2>
      <p>Darunter folgt die ausführliche Antwort mit Link <a href={PFAD}>zum Werkzeug</a>.</p>
    </>,
    quellen: [{ text: 'Jede Aussage zu Recht oder Steuern braucht eine Quelle', url: 'https://www.gesetze-im-internet.de/' }],
    verwandt: [],
  }],
}
