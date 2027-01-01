import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'regiebericht-rapportzettel-unterschied',
  titel: 'Regiebericht, Rapportzettel, Regiezettel: Unterschied',
  beschreibung: 'Regiebericht, Regiezettel, Rapportzettel, Stundenlohnzettel, Stundenzettel, Bautagebuch: Was ist was, und welchen Zettel brauchst du wann?',
  ueberschrift: 'Regiebericht, Rapportzettel, Regiezettel: Was ist der Unterschied?',
  kurz: <>Regiezettel, Regiebericht und Rapportzettel meinen in der Praxis dasselbe: einen Nachweis über Arbeiten, die nach Zeit und Material bezahlt werden. Die VOB/B nennt ihn Stundenlohnzettel. Der Stundenzettel für die Lohnabrechnung ist etwas anderes.</>,
  inhalt: <>
    <h2>Die Begriffe im Überblick</h2>
    <div className="tabelle"><table>
      <thead><tr><th>Begriff</th><th>Was damit gemeint ist</th><th>Für wen</th></tr></thead>
      <tbody>
        <tr><td>Regiezettel, Regiebericht</td><td>Nachweis über Arbeitszeit und Material bei Arbeiten nach Aufwand</td><td>Kunde</td></tr>
        <tr><td>Rapportzettel, Rapport</td><td>Dasselbe, auch in der Schweiz gebräuchlich</td><td>Kunde</td></tr>
        <tr><td>Stundenlohnzettel</td><td>Der Begriff aus § 15 VOB/B, mit Fristen für Abgabe und Rückgabe</td><td>Kunde</td></tr>
        <tr><td>Stundenzettel</td><td>Meist die Arbeitszeit eines Mitarbeiters. Manche Kunden nennen auch den Regiezettel so.</td><td>Büro, Lohnabrechnung</td></tr>
        <tr><td>Arbeitsbericht, Montagebericht</td><td>Beschreibt, was gemacht wurde, auch bei Festpreisaufträgen</td><td>Kunde oder Büro</td></tr>
        <tr><td>Bautagebuch</td><td>Hält den Ablauf der ganzen Baustelle fest: Wetter, Personal, Lieferungen, Störungen</td><td>Bauleitung</td></tr>
      </tbody>
    </table></div>
    <h2>Welchen Zettel brauchst du wann?</h2>
    <ul>
      <li><strong>Der Kunde will spontan etwas zusätzlich:</strong> Regiezettel, und vorher den Auftrag bestätigen lassen.</li>
      <li><strong>Fehlersuche ohne Festpreis:</strong> Regiezettel.</li>
      <li><strong>Auftrag mit vereinbarter VOB/B:</strong> Stundenlohnzettel, also ein Regiezettel, den du werktäglich oder wöchentlich einreichst.</li>
      <li><strong>Festpreisauftrag ohne Änderungen:</strong> Ein Arbeitsbericht reicht.</li>
      <li><strong>Arbeitszeit der Mitarbeiter:</strong> eigener Stundenzettel. Der Regiezettel ersetzt ihn nicht, weil er nur die Zeit bei diesem Kunden zeigt.</li>
    </ul>
    <h2>Kommt es auf die Überschrift an?</h2>
    <p>Wichtiger als der Name ist der Inhalt. Wenn im Vertrag oder in der Ausschreibung ein bestimmter Vordruck verlangt wird, nimm diesen. Sonst gilt: Datum, Arbeit, Namen, Stunden, Material und Unterschrift müssen drauf. Die ganze Liste steht unter <L zu="regiezettel-pflichtangaben">Was muss in einen Regiezettel?</L></p>
  </>,
  quellen: [Q.vob15, Q.bauprofessor],
  verwandt: ['regiezettel-vorlage', 'regiezettel-pflichtangaben', 'regiearbeiten-abrechnen'],
}
