import type { Quelle, RatgeberBereich } from '../../baukasten/typen'
import { GRATIS, PFAD, PREIS_TEXT } from './definition'
import { PUNKTE } from './daten'

// Nur aussagen, was in diesen Quellen steht. Die DIN 14676-1 selbst ist kostenpflichtig und wurde nicht gelesen.
const GENIUS: Quelle = { text: 'Hekatron: Bedienungsanleitung Genius H (Wartung)', url: 'https://www.hekatron-brandschutz.de/fileadmin/hekatron_elo/eloid/Bedienungsanleitung_Genius_H_7002955_V4-0_de.pdf' }
const EI: Quelle = { text: 'Ei Electronics: Leitfaden Rauchwarnmelder (Bauweisen und Fristen)', url: 'https://www.proviv.de/fileadmin/dateiliste/proviv/dokumente/interessantes/Leitfaden_Rauchwarnmelder.pdf' }
const ARTIKEL: Quelle = { text: 'Hekatron: Fachartikel zu den Anwendungsregeln (2019)', url: 'https://www.hekatron.de/fileadmin/news/Artikel_Anwendungsregeln.pdf' }

export const ratgeber: RatgeberBereich = {
  stand: '2027-01-01',
  uebersicht: {
    titel: 'Ratgeber Rauchmelder-Wartung',
    beschreibung: 'Protokoll, Prüffristen und Wohnungen ohne Zugang: kurze Antworten für alle, die Rauchmelder in Mietshäusern prüfen.',
    einleitung: 'Antworten für Elektriker und Hausmeisterdienste, die Rauchmelder in mehreren Wohnungen prüfen.',
  },
  kasten: {
    titel: 'Protokoll am Handy ausfüllen',
    text: `Haus einmal anlegen, Wohnung für Wohnung abhaken, PDF erzeugen. Bis ${GRATIS.wohnungen} Wohnungen gratis, sonst einmalig ${PREIS_TEXT}.`,
    knopf: 'Zum Wartungsprotokoll',
  },
  links: {
    titel: 'Ratgeber zur Rauchmelder-Wartung',
    auswahl: [
      ['wartungsprotokoll-checkliste', 'Checkliste: Was gehört ins Wartungsprotokoll?'],
      ['pruefintervall-und-tausch', 'Wie oft prüfen, wann tauschen?'],
      ['kein-zugang-zur-wohnung', 'Kein Zugang zur Wohnung: Was notieren?'],
    ],
  },
  seiten: [
    {
      slug: 'wartungsprotokoll-checkliste',
      titel: 'Rauchmelder prüfen: Checkliste für das Protokoll',
      beschreibung: 'Welche Punkte du bei jedem Rauchmelder prüfst und was ins Wartungsprotokoll gehört, damit du es später nachvollziehen kannst.',
      ueberschrift: 'Was gehört in ein Rauchmelder-Wartungsprotokoll?',
      kurz: <>Notiere je Wohnung Datum, Prüfer und Zugang und je Melder den Raum, das Gerät und das Ergebnis jedes Prüfpunkts. Mängel bekommen eine Maßnahme und eine Frist.</>,
      inhalt: <>
        <h2>Angaben zu Haus und Wohnung</h2>
        <ul>
          <li>Auftraggeber und Anschrift des Hauses</li>
          <li>Bezeichnung der Wohnung, zum Beispiel „2. OG links“</li>
          <li>Datum, Name des Prüfers, ob die Wohnung zugänglich war</li>
          <li>Ob sich die Nutzung eines Raums geändert hat</li>
        </ul>
        <h2>Prüfpunkte je Melder</h2>
        <ul>{PUNKTE.map(p => <li key={p}>{p}</li>)}</ul>
        <p>Für den Alarmtest gibt die Anleitung des Herstellers vor, was erlaubt ist. Beim Hekatron Genius H ist zum Beispiel nur die Testtaste zulässig.</p>
        <h2>Abschluss</h2>
        <p>Offene Mängel mit Maßnahme und Frist, der Termin der nächsten Inspektion und die Unterschrift des Prüfers. Für das ganze Haus hilft ein Sammelbericht ohne Bewohnernamen, den du an die Verwaltung geben kannst.</p>
        <p>Welche Räume einen Melder brauchen und wer für die Wartung zuständig ist, regelt das Landesrecht.</p>
      </>,
      quellen: [GENIUS, EI],
      verwandt: ['pruefintervall-und-tausch', 'kein-zugang-zur-wohnung'],
    },
    {
      slug: 'pruefintervall-und-tausch',
      titel: 'Rauchmelder: Wie oft prüfen, wann tauschen?',
      beschreibung: 'Abstand der Inspektion, die Bauweisen A, B und C und wann ein Rauchmelder nach spätestens 10 Jahren raus muss.',
      ueberschrift: 'Wie oft prüfen, wann tauschen?',
      kurz: <>Üblich ist eine Inspektion vor Ort alle 12 Monate. Getauscht wird nach Angabe des Herstellers, laut Fachartikel spätestens 10 Jahre und 6 Monate nach der Inbetriebnahme.</>,
      inhalt: <>
        <h2>Abstand der Inspektion</h2>
        <p>Die Quellen nennen 12 Monate, die Toleranz aber unterschiedlich: Hekatron schreibt ± 3 Monate, Ei Electronics und der Fachartikel + 3 Monate. Plane deshalb mit 12 Monaten.</p>
        <h2>Bauweisen A, B und C</h2>
        <div className="tabelle"><table>
          <thead><tr><th>Bauweise</th><th>Was sie selbst prüft</th><th>Vor Ort</th></tr></thead>
          <tbody>
            <tr><td>A</td><td>nichts, keine Ferninspektion</td><td>alle 12 Monate</td></tr>
            <tr><td>B</td><td>einen Teil</td><td>alle 30 Monate, Teile aus der Ferne</td></tr>
            <tr><td>C</td><td>alles</td><td>laut Herstellerangabe nicht nötig</td></tr>
          </tbody>
        </table></div>
        <p>Welche Bauweise ein Melder hat und was daraus folgt, steht in der Anleitung des Herstellers.</p>
        <h2>Tausch</h2>
        <p>Als typische Lebensdauer nennt Hekatron 10 Jahre. Wer das Datum der Inbetriebnahme notiert, sieht rechtzeitig, welche Melder im nächsten Jahr fällig werden.</p>
      </>,
      quellen: [GENIUS, EI, ARTIKEL],
      verwandt: ['wartungsprotokoll-checkliste'],
    },
    {
      slug: 'kein-zugang-zur-wohnung',
      titel: 'Rauchmelder-Wartung: kein Zugang zur Wohnung',
      beschreibung: 'Was du ins Protokoll schreibst, wenn bei der Rauchmelder-Wartung niemand öffnet oder der Zugang verweigert wird.',
      ueberschrift: 'Kein Zugang zur Wohnung: Was notieren?',
      kurz: <>Zähle die Wohnung nie als geprüft. Notiere Datum, Uhrzeit und was passiert ist, und führe ihre Melder als „nicht geprüft“.</>,
      inhalt: <>
        <h2>Was ins Protokoll gehört</h2>
        <ul>
          <li>Datum des Versuchs und Name des Prüfers</li>
          <li>Ob niemand geöffnet hat oder der Zugang verweigert wurde</li>
          <li>Bei teilweisem Zugang: welche Räume fehlen</li>
        </ul>
        <h2>Praktisch</h2>
        <ul>
          <li>Gib dem Auftraggeber die offenen Wohnungen getrennt an, damit er einen neuen Termin ankündigen kann.</li>
          <li>Wie oft nachgefasst werden muss, klärst du am besten vorab im Auftrag.</li>
        </ul>
        <p>Wo der Zugang nur schwer zu bekommen ist, können Melder mit Ferninspektion sinnvoll sein.</p>
      </>,
      quellen: [EI, ARTIKEL],
      verwandt: ['wartungsprotokoll-checkliste'],
    },
  ],
}
