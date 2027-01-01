import { PFAD, PREIS_TEXT } from '../definition'
import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'regiezettel-vorlage',
  titel: 'Regiezettel Vorlage als PDF, kostenlos zum Ausdrucken',
  beschreibung: 'Regiezettel-Vorlage als PDF für Elektriker: kostenlos, ohne Anmeldung, DIN A4. Mit Feldern für Arbeitszeit, Fahrt, Material und Unterschrift.',
  ueberschrift: 'Regiezettel-Vorlage als PDF',
  kurz: <>Hier bekommst du eine leere Regiezettel-Vorlage zum Ausdrucken. Sie ist kostenlos, du brauchst keine Anmeldung und keine E-Mail-Adresse.</>,
  inhalt: <>
    <p><a className="knopf" href={`${PFAD}/regiezettel-vorlage.pdf`}>Vorlage herunterladen (PDF, DIN A4)</a></p>
    <h2>Das steht auf der Vorlage</h2>
    <ul>
      <li>Betrieb, Auftraggeber, Baustelle, Auftragsnummer und Datum</li>
      <li>Wer die Arbeit angeordnet hat und wann</li>
      <li>Ausgeführte Arbeiten in Stichworten</li>
      <li>Arbeitszeit je Monteur mit Beginn, Ende und Pause</li>
      <li>Fahrtzeit und Kilometer</li>
      <li>Material mit Menge und Einheit</li>
      <li>Unterschrift von Monteur und Auftraggeber</li>
    </ul>
    <p>Preise stehen bewusst nicht darauf. Der Kunde bestätigt auf der Baustelle, was getan wurde. Die Preise kommen später auf die Rechnung.</p>
    <h2>So nutzt du sie auf der Baustelle</h2>
    <ol>
      <li>Trag vor Beginn ein, wer die Zusatzarbeit beauftragt hat. Lass dir den Auftrag am besten gleich schriftlich bestätigen.</li>
      <li>Füll den Zettel am selben Tag aus, solange du die Zeiten noch weißt.</li>
      <li>Beschreib die Arbeit so, dass sie auch in drei Monaten verständlich ist. „3 Steckdosen Küche versetzt, Schlitze geschlossen“ ist besser als „Elektroarbeiten“.</li>
      <li>Lass unterschreiben und gib dem Kunden eine Kopie oder ein Foto.</li>
    </ol>
    <p>Was im Einzelnen auf den Zettel gehört, steht unter <L zu="regiezettel-pflichtangaben">Was muss in einen Regiezettel?</L></p>
    <h2>Vorlage oder Generator?</h2>
    <div className="tabelle"><table>
      <thead><tr><th></th><th>PDF-Vorlage</th><th>Regiezettel-Generator</th></tr></thead>
      <tbody>
        <tr><td>Wofür</td><td>Zeiten und Material vor Ort festhalten</td><td>dasselbe, digital</td></tr>
        <tr><td>Ausfüllen</td><td>mit dem Stift</td><td>am Handy oder Rechner</td></tr>
        <tr><td>Rechnet Stunden zusammen</td><td>nein</td><td>ja</td></tr>
        <tr><td>Rechnet Lohn, Fahrt, Aufschlag und MwSt.</td><td>nein</td><td>ja, wenn du die Preise einschaltest</td></tr>
        <tr><td>Unterschrift des Kunden</td><td>auf Papier</td><td>auf dem Bildschirm</td></tr>
        <tr><td>Preis</td><td>kostenlos</td><td>Ausfüllen kostenlos, PDF {PREIS_TEXT}</td></tr>
      </tbody>
    </table></div>
    <p>Wer lieber mit dem Stift arbeitet, nimmt die Vorlage. Im Generator trägst du alles am Handy ein und lässt den Kunden dort unterschreiben.</p>
    <h2>Und eine Excel-Vorlage?</h2>
    <p>Eine Excel-Datei bieten wir nicht an. Wenn es dir ums Rechnen geht, schalte im Generator die Preise ein: Die Summen siehst du kostenlos. Bezahlen musst du nur, wenn du das fertige PDF haben möchtest.</p>
  </>,
  quellen: [Q.bauprofessor, Q.vob15],
  verwandt: ['regiezettel-pflichtangaben', 'regiezettel-nicht-unterschrieben', 'regiearbeiten-abrechnen'],
}
