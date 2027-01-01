import type { Ratgeber } from './typen'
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

/** Neue Seite: Datei anlegen und hier eintragen. Übersicht, Sitemap und Adresse folgen automatisch. */
export const RATGEBER: Ratgeber[] = [
  vorlage, pflichtangaben, unterschrift, unterschied, abrechnen,
  vobBgb, rechnung, stundensatz, anfahrt, material,
]

export const findeRatgeber = (slug: string) => RATGEBER.find(r => r.slug === slug)

/** Stand der Inhalte. Nur ändern, wenn die Texte wirklich geprüft wurden. */
export const STAND = '2027-01-01'
export const STAND_TEXT = '1. Januar 2027'
