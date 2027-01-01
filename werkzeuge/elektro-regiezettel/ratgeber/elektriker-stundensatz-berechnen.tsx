import { StundensatzRechner } from './rechner'
import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'elektriker-stundensatz-berechnen',
  titel: 'Elektriker Stundensatz berechnen, mit Rechner (2027)',
  beschreibung: 'Stundenverrechnungssatz im Elektrohandwerk selbst berechnen: kostenloser Rechner, Formel und Beispiel. Für Betriebsinhaber und Selbstständige.',
  ueberschrift: 'Stundensatz als Elektriker berechnen',
  kurz: <>Teile alle Kosten eines Jahres durch die Stunden, die du Kunden wirklich berechnen kannst, und schlag deinen Gewinn auf. Der häufigste Fehler ist, mit zu vielen Stunden zu rechnen.</>,
  inhalt: <>
    <h2>Rechner: dein Stundensatz</h2>
    <StundensatzRechner />
    <h2>Die Formel</h2>
    <p><strong>Jahreskosten ÷ verrechenbare Stunden + Gewinnzuschlag = Stundensatz netto</strong></p>
    <h3>1. Jahreskosten</h3>
    <ul>
      <li>Löhne samt Arbeitgeberanteil, Urlaubs- und Weihnachtsgeld</li>
      <li>Dein eigenes Gehalt als Inhaber</li>
      <li>Fahrzeuge, Werkzeug, Messgeräte und deren Prüfung</li>
      <li>Miete, Versicherungen, Software, Steuerberatung, Büro</li>
      <li>Abschreibungen und Zinsen</li>
    </ul>
    <p>Kosten, die du schon über den Materialaufschlag oder die Anfahrt hereinholst, ziehst du ab. Sonst berechnest du sie doppelt.</p>
    <h3>2. Verrechenbare Stunden</h3>
    <div className="tabelle"><table>
      <thead><tr><th>Beispiel für einen Monteur</th><th className="zahl">Stunden</th></tr></thead>
      <tbody>
        <tr><td>52 Wochen x 40 Stunden</td><td className="zahl">2.080</td></tr>
        <tr><td>30 Tage Urlaub</td><td className="zahl">− 240</td></tr>
        <tr><td>10 Feiertage</td><td className="zahl">− 80</td></tr>
        <tr><td>10 Krankheitstage</td><td className="zahl">− 80</td></tr>
        <tr><td>Anwesend</td><td className="zahl">1.680</td></tr>
        <tr className="summe"><td>Davon 75 % beim Kunden berechenbar</td><td className="zahl">1.260</td></tr>
      </tbody>
    </table></div>
    <p>Der Rest geht für Lager, Fahrten, Angebote, Schulung und Nacharbeit drauf. Die 75 Prozent sind ein Beispiel. Schau in deine Stundenzettel, wie hoch der Anteil bei dir ist.</p>
    <h3>3. Ergebnis</h3>
    <p>Ein Betrieb mit drei Monteuren hat 210.000 € Jahreskosten und 3 x 1.260 = 3.780 verrechenbare Stunden. Das sind 55,56 € je Stunde. Mit 10 Prozent Gewinnzuschlag werden daraus <strong>61,11 € netto</strong>.</p>
    <p>Hätte der Betrieb mit allen 2.080 Stunden gerechnet, käme er auf 37,02 € und würde mit jeder Stunde Verlust machen.</p>
    <h2>Was nehmen andere Elektriker?</h2>
    <p>Einen amtlichen Stundensatz gibt es nicht. Im Internet stehen viele Durchschnittswerte, oft ohne nachvollziehbare Quelle, deshalb nennen wir hier keinen. Einen guten Eindruck für deine Region bekommst du bei der Innung oder in der Betriebsberatung der Handwerkskammer.</p>
    <p>Ist im Vertrag kein Satz vereinbart, zählt die übliche Vergütung. Vereinbare deinen Satz deshalb immer vorher, auch bei kleinen <L zu="regiearbeiten-abrechnen">Regiearbeiten</L>.</p>
  </>,
  quellen: [Q.svs, Q.bgb632, Q.mischkalkulation],
  verwandt: ['materialaufschlag-elektriker', 'anfahrtskosten-handwerker-berechnen', 'regiearbeiten-abrechnen'],
}
