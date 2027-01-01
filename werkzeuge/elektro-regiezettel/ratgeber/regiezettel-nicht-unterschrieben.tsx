import { L } from './link'
import { Q } from './quellen'
import type { Ratgeber } from '../../../baukasten/typen'

export const seite: Ratgeber = {
  slug: 'regiezettel-nicht-unterschrieben',
  titel: 'Regiezettel nicht unterschrieben: Was jetzt?',
  beschreibung: 'Kunde unterschreibt den Regiezettel nicht? Was die Unterschrift beweist, welche Frist die VOB/B setzt und was du jetzt tun solltest. Mit Mustertext.',
  ueberschrift: 'Regiezettel nicht unterschrieben: Was jetzt?',
  kurz: <>Ohne Unterschrift ist dein Geld nicht automatisch verloren. Du musst dann aber auf andere Weise beweisen, dass die Arbeit beauftragt war und wie lange sie gedauert hat. Schick den Zettel deshalb sofort nachweisbar an den Kunden.</>,
  inhalt: <>
    <h2>Das solltest du gleich tun</h2>
    <ol>
      <li><strong>Auf dem Zettel vermerken</strong>, dass die Unterschrift verweigert wurde oder niemand da war, mit Datum, Uhrzeit und Name.</li>
      <li><strong>Zeugen notieren.</strong> Das kann auch der Kollege sein, der mitgearbeitet hat.</li>
      <li><strong>Fotos machen</strong> von der fertigen Arbeit und vom verbauten Material.</li>
      <li><strong>Den Zettel noch am selben Tag schicken</strong>, so dass du den Zugang belegen kannst.</li>
      <li><strong>Den Auftrag heraussuchen:</strong> Nachricht, E-Mail oder Gesprächsnotiz, in der die Zusatzarbeit bestellt wurde.</li>
    </ol>
    <h3>Mustertext für die Nachricht</h3>
    <blockquote>
      <p>Guten Tag Frau Beispiel,</p>
      <p>anbei der Regiezettel Nr. 2027-014 über die von Ihnen am 11.01. beauftragten Zusatzarbeiten, ausgeführt am 12.01.2027: 3,25 Stunden, Material laut Liste.</p>
      <p>Bitte schicken Sie mir den Zettel bis zum 19.01. unterschrieben zurück. Falls etwas nicht stimmt, sagen Sie mir bitte bis dahin, welche Angabe Sie anders sehen.</p>
      <p>Viele Grüße</p>
    </blockquote>
    <h2>Was die Unterschrift bewirkt</h2>
    <p>Mit der Unterschrift bestätigt der Auftraggeber Art und Umfang der Arbeit. Das OLG Köln hat entschieden, dass er daran gebunden ist. Er kommt davon nur los, wenn er beweist, dass die Angaben falsch waren und er das beim Unterschreiben nicht wusste.</p>
    <p>Die Unterschrift ersetzt aber <strong>nicht den Auftrag</strong>. Laut Bundesgerichtshof lässt sich allein aus unterschriebenen Stundenzetteln keine Vereinbarung über Stundenlohn ableiten. Das OLG Stuttgart hat das im Januar 2026 für einen VOB-Vertrag bestätigt.</p>
    <h2>Mit VOB/B hilft dir eine Frist</h2>
    <p>Ist die VOB/B vereinbart, muss der Auftraggeber Stundenlohnzettel unverzüglich zurückgeben, spätestens sechs Werktage nach Zugang. Einwände kann er auf dem Zettel oder getrennt schriftlich erheben. Gibt er den Zettel nicht rechtzeitig zurück, gilt er als anerkannt (§ 15 Abs. 3 VOB/B).</p>
    <p>Das hilft nur, wenn du den Zugang belegen kannst, der Zettel ordentlich ausgefüllt ist und Stundenlohn vorher vereinbart war.</p>
    <p>In einem reinen BGB-Vertrag, etwa mit vielen Privatkunden, gilt diese Frist nicht automatisch. Mehr dazu unter <L zu="stundenlohnarbeiten-vob-bgb">Stundenlohnarbeiten nach VOB und BGB</L>.</p>
    <h2>Wenn der Kunde die Unterschrift verweigert hat</h2>
    <p>Das OLG Hamm hat 2011 einen Auftraggeber zur Zahlung verurteilt, obwohl er nicht unterschrieben hatte. Ein Mitarbeiter sagte als Zeuge aus, dass die Zettel ordentlich ausgefüllt worden waren. Die Stunden waren plausibel, und nichts sprach für falsche Angaben.</p>
    <h2>Wer darf überhaupt unterschreiben?</h2>
    <p>Die Stunden darf jeder bestätigen, den der Auftraggeber dafür bestimmt hat, zum Beispiel sein Bauleiter. Neue Arbeiten im Stundenlohn <strong>beauftragen</strong> darf dieser Bauleiter damit noch nicht. Dafür braucht er eine eigene Vollmacht. Lass dir Zusatzaufträge deshalb vom Auftraggeber selbst bestätigen, eine kurze E-Mail genügt als Beleg.</p>
  </>,
  quellen: [Q.vob15, Q.bgh2003, Q.stuttgart, Q.hamm, Q.handwerksblatt],
  verwandt: ['regiezettel-pflichtangaben', 'stundenlohnarbeiten-vob-bgb', 'regiezettel-vorlage'],
}
