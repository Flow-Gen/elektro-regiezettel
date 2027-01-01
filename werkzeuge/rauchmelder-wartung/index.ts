import type { Werkzeug } from '../../baukasten/typen'
import { definition } from './definition'
import { ratgeber } from './ratgeber'

export const werkzeug: Werkzeug = { ...definition, ratgeber }
