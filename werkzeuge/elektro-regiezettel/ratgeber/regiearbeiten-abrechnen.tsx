import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'regiearbeiten-abrechnen',
  titel: 'Regiearbeiten abrechnen: Anleitung mit Beispiel',
  beschreibung: 'Was Regiearbeiten sind und wie du sie als Elektriker abrechnest: Auftrag, Stunden, Fahrt, Material und MwSt. Mit vollständig gerechnetem Beispiel.',
  ueberschrift: 'Regiearbeiten richtig abrechnen',
  kurz: <>Regiearbeiten sind Arbeiten, die nach Zeit und Material bezahlt werden statt zum Festpreis. Du rechnest Arbeitszeit mal Stundensatz, dazu Fahrt, Material mit Aufschlag und Mehrwertsteuer. Wichtig ist, dass der Kunde der Abrechnung nach Stunden vorher zugestimmt hat.</>,
  inhalt: <>
    <h2>Was sind Regiearbeiten?</h2>
    <p>Regiearbeiten heißen in der VOB Stundenlohnarbeiten. Typisch sind Arbeiten, deren Umfang vorher keiner kennt: eine Fehlersuche, eine zusätzliche Steckdose während des Umbaus oder eine Altinstallation, die beim Öffnen der Wand anders aussieht als geplant.</p>
    <h2>In fünf Schritten zur Abrechnung</h2>
    <ol>
      <li><strong>Vorher vereinbaren.</strong> Halte fest, dass nach Stunden abgerechnet wird, zu welchem Satz und wie die Anfahrt berechnet wird. Eine Nachricht, die der Kunde bestätigt, ist viel besser als eine mündliche Absprache.</li>
      <li><strong>Am selben Tag aufschreiben.</strong> Namen, Zeiten, Arbeit und Material kommen auf den <L zu="regiezettel-pflichtangaben">Regiezettel</L>.</li>
      <li><strong>Unterschreiben lassen.</strong> Falls das nicht klappt: <L zu="regiezettel-nicht-unterschrieben">Regiezettel nicht unterschrieben</L>.</li>
      <li><strong>Ausrechnen.</strong> Lohn, Fahrt, Material und Mehrwertsteuer, siehe Beispiel.</li>
      <li><strong>Rechnung schreiben</strong> und den Regiezettel beilegen. Ist die VOB/B vereinbart, rechnest du nach Abschluss der Arbeiten ab, spätestens alle vier Wochen.</li>
    </ol>
    <h2>Beispiel: zusätzliche Leitung im Bestand</h2>
    <p>Ein Geselle arbeitet 3 Stunden, ist insgesamt 30 Minuten unterwegs und fährt 12 km je Strecke. Das Material kostet im Einkauf 80 €. Die Sätze sind Beispielwerte, nimm deine eigenen.</p>
    <div className="tabelle"><table>
      <thead><tr><th>Posten</th><th>Rechnung</th><th className="zahl">Betrag</th></tr></thead>
      <tbody>
        <tr><td>Arbeits- und Fahrtzeit</td><td>3,5 h x 70,00 €</td><td className="zahl">245,00 €</td></tr>
        <tr><td>Kilometer</td><td>24 km x 0,50 €</td><td className="zahl">12,00 €</td></tr>
        <tr><td>Material</td><td>80,00 € + 15 %</td><td className="zahl">92,00 €</td></tr>
        <tr><td>Netto</td><td></td><td className="zahl">349,00 €</td></tr>
        <tr><td>MwSt.</td><td>19 %</td><td className="zahl">66,31 €</td></tr>
        <tr className="summe"><td>Gesamt</td><td></td><td className="zahl">415,31 €</td></tr>
      </tbody>
    </table></div>
    <p>Genau so rechnet auch unser Generator, wenn du „Preise mit auf den Zettel“ einschaltest. Wie du auf deine Sätze kommst, steht unter <L zu="elektriker-stundensatz-berechnen">Stundensatz</L>, <L zu="anfahrtskosten-handwerker-berechnen">Anfahrt</L> und <L zu="materialaufschlag-elektriker">Materialaufschlag</L>.</p>
    <h2>Darfst du Zeiten aufrunden?</h2>
    <p>Auf volle Viertelstunden aufrunden darfst du nach Auskunft der Handwerkskammer zu Köln nur, wenn das vorher ausdrücklich vereinbart ist. Große Sprünge sind riskant: Laut Stiftung Warentest hat das Landgericht Düsseldorf es für unzulässig erklärt, jede angefangene halbe Stunde voll zu berechnen. Pausen gehören nicht auf die Rechnung.</p>
    <h2>Wenn es deutlich teurer wird als geschätzt</h2>
    <p>Hast du einen unverbindlichen Kostenvoranschlag gegeben und merkst, dass er wesentlich überschritten wird, musst du das dem Kunden unverzüglich sagen (§ 649 BGB). Als Richtwert nennt die Handwerkskammer Frankfurt-Rhein-Main etwa 15 bis 20 Prozent. Der Kunde darf dann kündigen und zahlt, was bis dahin geleistet ist.</p>
    <h2>Vorsicht bei Aufträgen von Privatkunden vor Ort</h2>
    <p>Beauftragt dich eine Privatperson auf der Baustelle oder in ihrer Wohnung, kann ein 14-tägiges Widerrufsrecht bestehen. Fehlt die Belehrung, kannst du nach Angaben des ZDH auf deinen Arbeitskosten sitzen bleiben. Ausgenommen sind dringende Reparaturen, gemeint sind aber nur echte Notfälle. Muster dafür gibt es bei deiner Handwerkskammer oder Innung.</p>
  </>,
  quellen: [Q.vob2, Q.vob15, Q.aufrunden, Q.test, Q.bgb649, Q.kva, Q.widerruf],
  verwandt: ['stundenlohnarbeiten-vob-bgb', 'elektriker-stundensatz-berechnen', 'regiezettel-rechnung'],
}
