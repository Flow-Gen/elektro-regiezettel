import type { BelegWerkzeug } from '../../baukasten/typen'
import { definition, type RegieDaten } from './definition'
import { erstellePdf } from './pdf'
import { ratgeber } from './ratgeber'
import { erstelleVorlage } from './vorlage'

export const werkzeug: BelegWerkzeug<RegieDaten> = {
  ...definition,
  pdf: erstellePdf,
  ratgeber,
  downloads: { 'regiezettel-vorlage.pdf': erstelleVorlage },
}
