import type { BelegWerkzeug } from '../../baukasten/typen'
import { definition, type MusterDaten } from './definition'
import { erstellePdf } from './pdf'
import { ratgeber } from './ratgeber'

export const werkzeug: BelegWerkzeug<MusterDaten> = { ...definition, pdf: erstellePdf, ratgeber }
