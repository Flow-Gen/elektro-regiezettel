import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BASIS, pfad } from '../../../baukasten/format'
import { WERKZEUGE, findeWerkzeug } from '../../../werkzeuge'

type Props = { params: Promise<{ werkzeug: string }> }

// Alles, was nicht in werkzeuge/index.ts steht oder noch ein Entwurf ist, gibt es nicht (404).
export const dynamicParams = false
export const generateStaticParams = () => WERKZEUGE.map(w => ({ werkzeug: w.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = findeWerkzeug((await params).werkzeug)
  if (!w) return {}
  const url = BASIS + pfad(w)
  return {
    title: w.suche.titel,
    description: w.suche.beschreibung,
    keywords: w.suche.stichworte,
    openGraph: { title: w.suche.kurztitel, description: w.suche.teilen, url, siteName: 'flow-gen.ai', locale: 'de_DE', type: 'website' },
    alternates: { canonical: url },
    ...(w.status === 'entwurf' && { robots: { index: false } }),
  }
}

export default async function WerkzeugLayout({ params, children }: Props & { children: React.ReactNode }) {
  const w = findeWerkzeug((await params).werkzeug)
  if (!w) notFound()
  const daten = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: w.suche.kurztitel,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    description: w.suche.schema,
    offers: {
      '@type': 'Offer',
      price: (w.preisCent / 100).toFixed(2),
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
    },
    provider: { '@type': 'Organization', name: 'flow-gen.ai', url: BASIS },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(daten) }} />
      {children}
    </>
  )
}
