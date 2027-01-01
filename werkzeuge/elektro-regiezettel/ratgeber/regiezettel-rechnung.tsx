import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'regiezettel-rechnung',
  titel: 'Vom Regiezettel zur Rechnung: Pflichtangaben 2027',
  beschreibung: 'Ersetzt der Regiezettel die Rechnung? Welche Angaben auf die Rechnung müssen, was 2027 bei der E-Rechnung gilt und wie lange du alles aufbewahrst.',
  ueberschrift: 'Vom Regiezettel zur Rechnung',
  kurz: <>Der Regiezettel ersetzt die Rechnung nicht. Er belegt Stunden und Material, die Rechnung fordert das Geld. Leg den Zettel der Rechnung bei, dann kann der Kunde sie leichter prüfen.</>,
  inhalt: <>
    <h2>Das muss auf die Rechnung</h2>
    <ul>
      <li>Name und Anschrift von dir und dem Kunden</li>
      <li>Deine Steuernummer oder USt-IdNr.</li>
      <li>Ausstellungsdatum und fortlaufende Rechnungsnummer</li>
      <li>Art und Umfang der Leistung, Menge und Bezeichnung des Materials</li>
      <li>Zeitpunkt der Leistung</li>
      <li>Nettobetrag, Steuersatz, Steuerbetrag</li>
    </ul>
    <p>Bis 250 € brutto genügen weniger Angaben: dein Name mit Anschrift, Datum, Leistung, Gesamtbetrag und Steuersatz.</p>
    <p>Arbeitest du als Subunternehmer für einen anderen Baubetrieb, kann die Steuerschuld auf ihn übergehen. Dann weist du keine Umsatzsteuer aus und schreibst „Steuerschuldnerschaft des Leistungsempfängers“ auf die Rechnung. Klär das im Zweifel mit deiner Steuerberatung.</p>
    <h2>Brauchst du 2027 eine E-Rechnung?</h2>
    <div className="tabelle"><table>
      <thead><tr><th>Dein Fall</th><th>Was gilt</th></tr></thead>
      <tbody>
        <tr><td>Kunde ist Privatperson</td><td>Keine Pflicht zur E-Rechnung</td></tr>
        <tr><td>Kunde ist Unternehmen, dein Umsatz 2026 lag über 800.000 €</td><td>E-Rechnung grundsätzlich Pflicht für Leistungen ab 1. Januar 2027</td></tr>
        <tr><td>Kunde ist Unternehmen, dein Umsatz 2026 lag bei höchstens 800.000 €</td><td>Papier geht bis Ende 2027, ein normales PDF nur mit Zustimmung des Kunden</td></tr>
        <tr><td>Rechnung bis 250 € brutto, oder du bist Kleinunternehmer</td><td>Von der Ausstellungspflicht ausgenommen</td></tr>
      </tbody>
    </table></div>
    <p>Empfangen können musst du E-Rechnungen schon seit 2025. Das PDF aus unserem Generator ist ein Regiezettel, keine Rechnung und keine E-Rechnung.</p>
    <h2>Bis wann musst du abrechnen?</h2>
    <p>Für Arbeiten an Gebäuden musst du grundsätzlich innerhalb von sechs Monaten eine Rechnung ausstellen, auch an Privatpersonen. Bei vereinbarter VOB/B sollen Stundenlohnrechnungen spätestens alle vier Wochen kommen. Je schneller du abrechnest, desto besser erinnert sich der Kunde.</p>
    <h2>Wie lange musst du die Zettel aufbewahren?</h2>
    <p>Rechnungen und Buchungsbelege bewahrst du acht Jahre auf. Die Frist beginnt mit dem Ende des Kalenderjahres. Für Regiezettel nennt die IHK keine eigene Frist. Gehören sie zur Rechnung oder erklären sie erst, wie der Betrag zustande kommt, heb sie am besten genauso lange auf.</p>
    <p>Wie du die Beträge ausrechnest, steht unter <L zu="regiearbeiten-abrechnen">Regiearbeiten abrechnen</L>.</p>
  </>,
  quellen: [Q.rechnung, Q.erechnung, Q.vob15, Q.aufbewahrung],
  verwandt: ['regiearbeiten-abrechnen', 'regiezettel-pflichtangaben', 'stundenlohnarbeiten-vob-bgb'],
}
