import type { MetadataRoute } from 'next'
import { PFAD } from '../lib/regiezettel'
import { RATGEBER, STAND } from '../ratgeber'

const BASIS = `https://flow-gen.ai${PFAD}`

// Öffentlich unter https://flow-gen.ai/handwerk/elektro-regiezettel/sitemap.xml
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASIS, lastModified: STAND },
    { url: `${BASIS}/ratgeber`, lastModified: STAND },
    ...RATGEBER.map(r => ({ url: `${BASIS}/${r.slug}`, lastModified: STAND })),
  ]
}
