import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'materialaufschlag-elektriker',
  titel: 'Materialaufschlag für Elektriker: Wie viel Prozent?',
  beschreibung: 'Wie hoch der Materialaufschlag im Elektrohandwerk sein kann, wie du ihn berechnest und warum Aufschlag und Marge nicht dasselbe sind. Mit Tabelle.',
  ueberschrift: 'Materialaufschlag für Elektriker',
  kurz: <>Ein Betriebsberater der Handwerkskammer Region Stuttgart nennt für das Handwerk 10 bis 30 Prozent als Spanne. Der passende Wert hängt vom Produkt ab und davon, wie viele Gemeinkosten schon in deinem Stundensatz stecken.</>,
  inhalt: <>
    <h2>So rechnest du</h2>
    <p><strong>Einkaufspreis netto x (1 + Aufschlag) = Verkaufspreis netto</strong></p>
    <p>Beispiel: 80 € Einkauf mit 15 Prozent Aufschlag ergeben 92 € netto.</p>
    <h2>Aufschlag und Marge sind nicht dasselbe</h2>
    <p>Der Aufschlag bezieht sich auf den Einkaufspreis, die Marge auf den Verkaufspreis. Wer 20 Prozent Marge braucht, muss 25 Prozent aufschlagen.</p>
    <div className="tabelle"><table>
      <thead><tr><th>Aufschlag</th><th className="zahl">Aus 100 € werden</th><th className="zahl">Marge</th></tr></thead>
      <tbody>
        <tr><td>10 %</td><td className="zahl">110 €</td><td className="zahl">9,1 %</td></tr>
        <tr><td>15 %</td><td className="zahl">115 €</td><td className="zahl">13,0 %</td></tr>
        <tr><td>20 %</td><td className="zahl">120 €</td><td className="zahl">16,7 %</td></tr>
        <tr><td>25 %</td><td className="zahl">125 €</td><td className="zahl">20,0 %</td></tr>
        <tr><td>30 %</td><td className="zahl">130 €</td><td className="zahl">23,1 %</td></tr>
      </tbody>
    </table></div>
    <h2>Was der Aufschlag abdecken muss</h2>
    <ul>
      <li>Auswählen, bestellen, abholen und lagern</li>
      <li>Verschnitt bei Leitungen und angebrochene Packungen</li>
      <li>Geld, das du vorstreckst, bis der Kunde zahlt</li>
      <li>Austausch, wenn ein Teil defekt ist</li>
    </ul>
    <h2>Ein Satz für alles oder gestaffelt?</h2>
    <p>Bei einer Wallbox bringt ein kleiner Prozentsatz schon einen ordentlichen Betrag. Bei Dübeln, Klemmen und Schrauben deckt auch ein hoher Satz kaum den Aufwand. Viele Betriebe staffeln deshalb nach Einkaufspreis. Für Kleinmaterial kannst du eine Pauschale vereinbaren, statt jede Klemme aufzuschreiben.</p>
    <h2>Muss der Kunde den Aufschlag sehen?</h2>
    <p>Üblich ist, auf der Rechnung den Verkaufspreis zu nennen, nicht den Einkaufspreis und den Aufschlag. Anders ist es, wenn du Abrechnung zum Einkaufspreis oder zum Nachweis vereinbart hast. Dann hältst du dich daran.</p>
    <p>Gut zu wissen: Mit eingeschalteten Preisen weist der Generator den Aufschlag im PDF in Prozent aus. Möchtest du das nicht, setz den Haken bei „Material-Aufschlag im PDF nicht zeigen“. Dann stehen dort gleich deine Verkaufspreise.</p>
    <p>Trenn in der Rechnung Material und Arbeitskosten. Privatkunden können 20 Prozent der Arbeits- und Fahrtkosten von der Steuer abziehen, höchstens 1.200 € im Jahr. Für Material gilt das nicht.</p>
    <h2>Bei öffentlichen Aufträgen aufpassen</h2>
    <p>Gemeinkosten nach Belieben zwischen Lohn und Material zu verschieben, ist bei öffentlichen Ausschreibungen nicht erlaubt. Dort muss jede Position zu deiner Kalkulation passen.</p>
    <p>Wie Material in die Abrechnung kommt, zeigt das Beispiel unter <L zu="regiearbeiten-abrechnen">Regiearbeiten abrechnen</L>.</p>
  </>,
  quellen: [Q.mischkalkulation, Q.steuerbonus],
  verwandt: ['elektriker-stundensatz-berechnen', 'regiearbeiten-abrechnen', 'anfahrtskosten-handwerker-berechnen'],
}
