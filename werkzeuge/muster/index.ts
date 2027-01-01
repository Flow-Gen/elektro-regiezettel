import type { Werkzeug } from '../../baukasten/typen'
import { definition, type MusterDaten } from './definition'
import { erstellePdf } from './pdf'
import { ratgeber } from './ratgeber'

export const werkzeug: Werkzeug<MusterDaten> = { ...definition, pdf: erstellePdf, ratgeber }
