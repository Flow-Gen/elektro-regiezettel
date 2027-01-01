import type { RatgeberBereich } from '../../../baukasten/typen'
import { PREIS_TEXT } from '../definition'
import { seite as vorlage } from './regiezettel-vorlage'
import { seite as pflichtangaben } from './regiezettel-pflichtangaben'
import { seite as unterschrift } from './regiezettel-nicht-unterschrieben'
import { seite as unterschied } from './regiebericht-rapportzettel-unterschied'
import { seite as abrechnen } from './regiearbeiten-abrechnen'
import { seite as vobBgb } from './stundenlohnarbeiten-vob-bgb'
import { seite as rechnung } from './regiezettel-rechnung'
import { seite as stundensatz } from './elektriker-stundensatz-berechnen'
import { seite as anfahrt } from './anfahrtskosten-handwerker-berechnen'
import { seite as material } from './materialaufschlag-elektriker'

export const ratgeber: RatgeberBereich = {
  stand: '2027-01-01',
  uebersicht: {
    titel: 'Ratgeber Regiearbeiten für Elektriker',
    beschreibung: 'Regiezettel, Stundensatz, Anfahrt, Material und Rechnung: verständliche Antworten für Elektriker, mit Quellen, Rechnern und kostenloser Vorlage.',
    einleitung: 'Hier findest du Antworten auf Fragen, die bei Arbeiten nach Stunden immer wieder auftauchen.',
  },
  kasten: {
    titel: 'Regiezettel am Handy ausfüllen',
    text: `Zeiten, Arbeiten und Material eintragen und den Kunden auf dem Bildschirm unterschreiben lassen. Preise rechnet der Generator nur dazu, wenn du willst. Ausfüllen ist kostenlos, das fertige PDF kostet einmalig ${PREIS_TEXT}.`,
    knopf: 'Zum Regiezettel-Generator',
  },
  links: {
    titel: 'Ratgeber für Regiearbeiten',
    auswahl: [
      ['regiezettel-vorlage', 'Kostenlose Regiezettel-Vorlage (PDF)'],
      ['regiezettel-pflichtangaben', 'Was muss in einen Regiezettel?'],
      ['regiezettel-nicht-unterschrieben', 'Regiezettel nicht unterschrieben: Was jetzt?'],
      ['regiearbeiten-abrechnen', 'Regiearbeiten richtig abrechnen'],
      ['elektriker-stundensatz-berechnen', 'Stundensatz als Elektriker berechnen'],
    ],
  },
  // Neue Seite: Datei anlegen und hier eintragen. Übersicht, Sitemap und Adresse folgen automatisch.
  seiten: [
    vorlage, pflichtangaben, unterschrift, unterschied, abrechnen,
    vobBgb, rechnung, stundensatz, anfahrt, material,
  ],
}
