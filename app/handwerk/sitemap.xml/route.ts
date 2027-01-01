import { alleSeiten, sitemapAntwort } from '../../../baukasten/sitemap'

// Zentrale Sitemap. Die Homepage zeigt sie unter https://flow-gen.ai/sitemap.xml
export const dynamic = 'force-static'
export const GET = () => sitemapAntwort(alleSeiten())
