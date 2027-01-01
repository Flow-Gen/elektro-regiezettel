import { AnfahrtRechner } from './rechner'
import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'anfahrtskosten-handwerker-berechnen',
  titel: 'Anfahrtskosten für Handwerker berechnen, mit Rechner',
  beschreibung: 'Anfahrt als Handwerker richtig berechnen: kostenloser Rechner für Fahrtzeit und Kilometer, Vergleich mit der Pauschale und was du vorher vereinbaren musst.',
  ueberschrift: 'Anfahrtskosten berechnen',
  kurz: <>Zur Anfahrt gehören die Fahrtzeit deiner Leute und die Kosten des Fahrzeugs, jeweils für Hin- und Rückweg. Nenn dem Kunden den Betrag oder die Berechnung, bevor er den Auftrag gibt.</>,
  inhalt: <>
    <h2>Rechner: deine Anfahrt</h2>
    <AnfahrtRechner />
    <h2>Drei Wege, die Anfahrt abzurechnen</h2>
    <div className="tabelle"><table>
      <thead><tr><th>Methode</th><th>Passt gut, wenn</th><th>Nachteil</th></tr></thead>
      <tbody>
        <tr><td>Zeit und Kilometer</td><td>deine Kunden unterschiedlich weit weg sind</td><td>Kunde kennt den Betrag vorher nur ungefähr</td></tr>
        <tr><td>Pauschale je Zone, zum Beispiel bis 10, 20 und 40 km</td><td>du viele kleine Aufträge in der Region hast</td><td>im Einzelfall mal zu viel, mal zu wenig</td></tr>
        <tr><td>Im Stundensatz enthalten</td><td>du lange auf derselben Baustelle bist</td><td>lohnt sich bei kurzen Einsätzen nicht</td></tr>
      </tbody>
    </table></div>
    <h2>Beispiel</h2>
    <p>12 km und 20 Minuten je Strecke, ein Monteur, 60 € je Stunde Fahrtzeit und 0,50 € je Kilometer: 40 € für die Zeit und 12 € für die Kilometer, zusammen <strong>52 € netto</strong>. Fahren zwei Monteure mit, sind es 92 €.</p>
    <h2>Was du beachten solltest</h2>
    <ul>
      <li><strong>Vorher sagen.</strong> Nenn die Anfahrt im Angebot oder bestätige sie nach einem Telefonat kurz schriftlich.</li>
      <li><strong>Gleicher Satz für Fahrt und Arbeit?</strong> Laut Stiftung Warentest wird Fahrtzeit oft etwa 10 Prozent günstiger berechnet als Arbeitszeit, und Gerichte urteilen nicht einheitlich. Mit einer klaren Vereinbarung vermeidest du die Diskussion.</li>
      <li><strong>Vergessenes Werkzeug zahlt der Betrieb.</strong> Eine zweite Fahrt, weil bei dir etwas gefehlt hat, darfst du nicht berechnen.</li>
      <li><strong>Mehrere Kunden auf einer Tour:</strong> Berechne jedem nur seinen Anteil, nicht jedem die volle Strecke ab Betrieb.</li>
    </ul>
    <h2>Kann der Kunde die Anfahrt von der Steuer absetzen?</h2>
    <p>Ja. Bei Handwerkerleistungen im Privathaushalt zählen Fahrtkosten zu den begünstigten Kosten. Abziehbar sind 20 Prozent, zusammen mit den Arbeitskosten höchstens 1.200 € im Jahr. Dafür braucht der Kunde eine Rechnung mit getrennt ausgewiesenen Kosten und muss unbar zahlen, zum Beispiel per Überweisung.</p>
    <p>Im Generator schaltest du „Preise mit auf den Zettel“ ein und gibst die gesamte Fahrtzeit und die einfache Strecke ein. Den Rückweg bei den Kilometern rechnet er dazu. Die Fahrtzeit nimmt er mit demselben Satz wie die Arbeitszeit. Die komplette Abrechnung zeigt <L zu="regiearbeiten-abrechnen">Regiearbeiten abrechnen</L>.</p>
  </>,
  quellen: [Q.test, Q.anfahrt, Q.steuerbonus],
  verwandt: ['elektriker-stundensatz-berechnen', 'regiearbeiten-abrechnen', 'materialaufschlag-elektriker'],
}
