import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'regiezettel-pflichtangaben',
  titel: 'Was muss in einen Regiezettel? Liste für Elektriker',
  beschreibung: 'Welche Angaben auf einen Regiezettel gehören, ob er Pflicht ist und welche Lücken später Geld kosten. Mit Beispielen aus dem Elektrohandwerk.',
  ueberschrift: 'Was muss in einen Regiezettel?',
  kurz: <>Auf den Regiezettel gehören Baustelle, Datum, ausgeführte Arbeit, Namen und Stunden der Monteure sowie das verbrauchte Material. Ein allgemeines Gesetz, das eine bestimmte Form vorschreibt, gibt es nicht. Ist die VOB/B vereinbart, musst du aber Stundenlohnzettel einreichen.</>,
  inhalt: <>
    <h2>Die Liste zum Abhaken</h2>
    <div className="tabelle"><table>
      <thead><tr><th>Angabe</th><th>Beispiel</th></tr></thead>
      <tbody>
        <tr><td>Betrieb und Auftraggeber</td><td>Elektro Muster, Familie Beispiel</td></tr>
        <tr><td>Baustelle</td><td>Musterweg 4, 2. OG links</td></tr>
        <tr><td>Datum der Ausführung</td><td>12.01.2027</td></tr>
        <tr><td>Angeordnet von, am</td><td>Frau Beispiel, Bauherrin, 11.01.2027</td></tr>
        <tr><td>Ausgeführte Arbeit</td><td>Zuleitung Kochfeld neu verlegt, 5 x 2,5 mm², ca. 9 m, Altleitung stillgelegt</td></tr>
        <tr><td>Monteure mit Qualifikation</td><td>A. Muster (Geselle), B. Muster (Azubi)</td></tr>
        <tr><td>Zeiten je Person</td><td>8:00 bis 11:30, Pause 0:15, also 3,25 h</td></tr>
        <tr><td>Zuschläge</td><td>Nacht-, Sonntags- oder Feiertagsarbeit getrennt</td></tr>
        <tr><td>Material mit Menge</td><td>9 m NYM-J 5 x 2,5, 1 Herdanschlussdose</td></tr>
        <tr><td>Geräte und Sonderkosten</td><td>Mauernutfräse 1 h, Entsorgung</td></tr>
        <tr><td>Fahrt</td><td>24 km, 40 Minuten, falls vereinbart</td></tr>
        <tr><td>Unterschriften mit Datum</td><td>Monteur und Auftraggeber, Name in Druckbuchstaben</td></tr>
      </tbody>
    </table></div>
    <p>Eine fertige Vorlage mit diesen Feldern findest du unter <L zu="regiezettel-vorlage">Regiezettel-Vorlage als PDF</L>.</p>
    <h2>Ist ein Regiezettel Pflicht?</h2>
    <p><strong>Mit VOB/B:</strong> Ja. Nach § 15 Abs. 3 VOB/B reichst du Stundenlohnzettel ein, je nach Verkehrssitte werktäglich oder wöchentlich, sofern nichts anderes vereinbart ist. Außerdem musst du die Arbeiten vor Beginn anzeigen.</p>
    <p><strong>Ohne VOB/B:</strong> Eine allgemeine Pflicht gibt es nicht. Ohne Aufzeichnung wird es aber schwer, die Stunden zu beweisen. Und beweisen musst du sie, wenn der Kunde sie bestreitet.</p>
    <h2>Wie genau muss die Arbeit beschrieben sein?</h2>
    <p>Der Bundesgerichtshof hat 2009 entschieden: Um Stundenlohn zu verlangen, musst du grundsätzlich nur darlegen, wie viele Stunden angefallen sind. Du musst sie nicht einzelnen Tätigkeiten zuordnen, es sei denn, das ist vereinbart.</p>
    <p>Trotzdem lohnt sich die genaue Beschreibung. Kommt es zum Streit, dient ein ausführlicher Zettel deinen Mitarbeitern als Erinnerungsstütze, wenn sie als Zeugen aussagen müssen.</p>
    <h2>Diese Lücken führen oft zu Streit</h2>
    <ul>
      <li><strong>Kein Auftrag notiert.</strong> Die Unterschrift bestätigt die Stunden, aber normalerweise nicht, dass Stundenlohn vereinbart war.</li>
      <li><strong>Nur eine Gesamtzahl.</strong> „7 Stunden“ lässt offen, ob eine Person sieben oder zwei Personen je dreieinhalb Stunden da waren.</li>
      <li><strong>Vertragsarbeit und Zusatzarbeit gemischt.</strong> Trenn, was im Festpreis steckt und was zusätzlich kam.</li>
      <li><strong>Erst am Monatsende geschrieben.</strong> Aus dem Gedächtnis ergänzte Zeiten sind leicht angreifbar.</li>
    </ul>
  </>,
  quellen: [Q.vob15, Q.bauprofessor, Q.bgh2009, Q.bgh2003, Q.hamm],
  verwandt: ['regiezettel-vorlage', 'regiezettel-nicht-unterschrieben', 'regiebericht-rapportzettel-unterschied'],
}
