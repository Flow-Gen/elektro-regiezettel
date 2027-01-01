import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'stundenlohnarbeiten-vob-bgb',
  titel: 'Stundenlohnarbeiten nach VOB/B und BGB einfach erklärt',
  beschreibung: 'Wann Stundenlohnarbeiten bezahlt werden müssen: Regeln nach § 2 und § 15 VOB/B und nach BGB im Vergleich, mit Fristen und wichtigen Urteilen.',
  ueberschrift: 'Stundenlohnarbeiten nach VOB/B und BGB',
  kurz: <>Nach VOB/B werden Stundenlohnarbeiten nur bezahlt, wenn sie vor Beginn ausdrücklich als solche vereinbart wurden. Im BGB-Vertrag steht diese strenge Regel nicht, aber auch dort musst du Auftrag und Stunden beweisen können.</>,
  inhalt: <>
    <h2>Welche Regeln gelten für deinen Auftrag?</h2>
    <p>Die VOB/B ist kein Gesetz. Sie gilt nur, wenn sie im Vertrag vereinbart ist, zum Beispiel bei öffentlichen Aufträgen oder wenn du für einen Generalunternehmer arbeitest. Steht nichts dazu im Vertrag, gilt das BGB.</p>
    <h2>Der Vergleich</h2>
    <div className="tabelle"><table>
      <thead><tr><th>Frage</th><th>Mit VOB/B</th><th>Nur BGB</th></tr></thead>
      <tbody>
        <tr><td>Muss Stundenlohn vereinbart sein?</td><td>Ja, ausdrücklich und vor Beginn (§ 2 Abs. 10)</td><td>Kein eigener Paragraf. Wer nach Stunden abrechnen will, sollte es trotzdem vorher festhalten.</td></tr>
        <tr><td>Kein Preis vereinbart?</td><td>Ortsübliche Vergütung (§ 15 Abs. 1)</td><td>Übliche Vergütung (§ 632 Abs. 2)</td></tr>
        <tr><td>Beginn anzeigen?</td><td>Ja, vor Beginn (§ 15 Abs. 3)</td><td>Nicht vorgeschrieben, aber sinnvoll</td></tr>
        <tr><td>Zettel einreichen?</td><td>Werktäglich oder wöchentlich, je nach Verkehrssitte</td><td>Nicht vorgeschrieben, aber wichtig als Beweis</td></tr>
        <tr><td>Kunde reagiert nicht?</td><td>Nach sechs Werktagen gilt der Zettel als anerkannt</td><td>Keine automatische Anerkennung</td></tr>
        <tr><td>Rechnung?</td><td>Nach Abschluss, spätestens alle vier Wochen (§ 15 Abs. 4)</td><td>Keine eigene Frist im Werkvertragsrecht, aber im Steuerrecht</td></tr>
      </tbody>
    </table></div>
    <h2>Was Gerichte dazu entschieden haben</h2>
    <ul>
      <li><strong>Unterschrift ist kein Auftrag.</strong> Unterschreibt der Bauleiter Stundenzettel, entsteht daraus allein keine Vereinbarung über Stundenlohn (BGH 2003, OLG Stuttgart 2026).</li>
      <li><strong>Stunden genügen grundsätzlich.</strong> Du musst nicht jede Stunde einer Tätigkeit zuordnen, solange das nicht vereinbart ist (BGH 2009).</li>
      <li><strong>Du musst wirtschaftlich arbeiten.</strong> Wer trödelt, riskiert, dass der Kunde Geld gegenrechnet. Beweisen muss das grundsätzlich der Kunde (BGH 2009).</li>
    </ul>
    <h2>So sicherst du dich ab</h2>
    <p>Schreib vor Beginn eine kurze Nachricht und lass sie bestätigen, zum Beispiel:</p>
    <blockquote><p>Wie besprochen verlegen wir zusätzlich die Zuleitung für das Kochfeld. Abrechnung nach Stunden: 70 € netto je Stunde und Monteur, Anfahrt nach Aufwand, Material nach Verbrauch. Bitte kurz bestätigen, dann fangen wir an.</p></blockquote>
    <p>Danach kommt alles auf den Regiezettel. Was tun, wenn er nicht unterschrieben wird, steht unter <L zu="regiezettel-nicht-unterschrieben">Regiezettel nicht unterschrieben</L>.</p>
  </>,
  quellen: [Q.vob2, Q.vob15, Q.bgb632, Q.bgh2003, Q.bgh2009, Q.stuttgart, Q.rechnung],
  verwandt: ['regiezettel-nicht-unterschrieben', 'regiearbeiten-abrechnen', 'regiezettel-rechnung'],
}
