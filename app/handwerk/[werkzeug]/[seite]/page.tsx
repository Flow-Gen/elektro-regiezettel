import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BASIS, pfad, standText } from '../../../../baukasten/format'
import { Rahmen } from '../../../../baukasten/rahmen'
import { findeRatgeber, findeWerkzeug } from '../../../../werkzeuge'

type Props = { params: Promise<{ werkzeug: string; seite: string }> }

export const dynamicParams = false
export const generateStaticParams = ({ params }: { params: { werkzeug: string } }) =>
  findeWerkzeug(params.werkzeug)?.ratgeber?.seiten.map(s => ({ seite: s.slug })) ?? []

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { werkzeug, seite: slug } = await params
  const w = findeWerkzeug(werkzeug)
  const seite = w && findeRatgeber(w, slug)
  if (!seite) return {}
  const url = `${BASIS}${pfad(w)}/${seite.slug}`
  return {
    title: seite.titel,
    description: seite.beschreibung,
    keywords: null,
    alternates: { canonical: url },
    openGraph: { title: seite.titel, description: seite.beschreibung, url, siteName: 'flow-gen.ai', locale: 'de_DE', type: 'article' },
  }
}

export default async function RatgeberSeite({ params }: Props) {
  const { werkzeug, seite: slug } = await params
  const w = findeWerkzeug(werkzeug)
  const seite = w && findeRatgeber(w, slug)
  if (!w?.ratgeber || !seite) notFound()
  const { stand, kasten } = w.ratgeber
  const PFAD = pfad(w)
  const start = BASIS + PFAD
  const url = `${start}/${seite.slug}`
  const daten = [
    {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: seite.ueberschrift, description: seite.beschreibung, inLanguage: 'de',
      datePublished: stand, dateModified: stand, mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'flow-gen.ai', url: 'https://flow-gen.ai' },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: w.kurzname, item: start },
        { '@type': 'ListItem', position: 2, name: 'Ratgeber', item: `${start}/ratgeber` },
        { '@type': 'ListItem', position: 3, name: seite.ueberschrift, item: url },
      ],
    },
  ]
  return (
    <Rahmen w={w}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(daten) }} />
      <p className="pfad"><a href={`${PFAD}/ratgeber`}>Ratgeber</a></p>
      <h1>{seite.ueberschrift}</h1>
      <p className="kurz">{seite.kurz}</p>
      <p className="stand">Stand: {standText(stand)}. Für Deutschland. Allgemeine Informationen, keine Rechts- oder Steuerberatung.</p>
      {seite.inhalt}

      <section className="werkzeug">
        <h2>{kasten.titel}</h2>
        <p>{kasten.text}</p>
        <a className="knopf" href={PFAD}>{kasten.knopf}</a>
      </section>

      {seite.verwandt.length > 0 && <h2>Passt dazu</h2>}
      <ul>
        {seite.verwandt.map(slug => {
          const r = findeRatgeber(w, slug)
          return r && <li key={slug}><a href={`${PFAD}/${slug}`}>{r.ueberschrift}</a></li>
        })}
      </ul>

      <h2>Quellen</h2>
      <ul className="quellen">
        {seite.quellen.map(q => <li key={q.url}><a href={q.url} rel="noopener">{q.text}</a></li>)}
      </ul>
    </Rahmen>
  )
}
