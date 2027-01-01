import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PFAD, PREIS_TEXT } from '../../lib/regiezettel'
import { RATGEBER, STAND, STAND_TEXT, findeRatgeber } from '../../ratgeber'
import { Rahmen } from '../../ratgeber/rahmen'

const BASIS = `https://flow-gen.ai${PFAD}`

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => RATGEBER.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const seite = findeRatgeber((await params).slug)
  if (!seite) return {}
  const url = `${BASIS}/${seite.slug}`
  return {
    title: seite.titel,
    description: seite.beschreibung,
    keywords: null,
    alternates: { canonical: url },
    openGraph: { title: seite.titel, description: seite.beschreibung, url, siteName: 'flow-gen.ai', locale: 'de_DE', type: 'article' },
  }
}

export default async function RatgeberSeite({ params }: Props) {
  const seite = findeRatgeber((await params).slug)
  if (!seite) notFound()
  const url = `${BASIS}/${seite.slug}`
  const daten = [
    {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: seite.ueberschrift, description: seite.beschreibung, inLanguage: 'de',
      datePublished: STAND, dateModified: STAND, mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'flow-gen.ai', url: 'https://flow-gen.ai' },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Regiezettel-Generator', item: BASIS },
        { '@type': 'ListItem', position: 2, name: 'Ratgeber', item: `${BASIS}/ratgeber` },
        { '@type': 'ListItem', position: 3, name: seite.ueberschrift, item: url },
      ],
    },
  ]
  return (
    <Rahmen>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(daten) }} />
      <p className="pfad"><a href={`${PFAD}/ratgeber`}>Ratgeber</a></p>
      <h1>{seite.ueberschrift}</h1>
      <p className="kurz">{seite.kurz}</p>
      <p className="stand">Stand: {STAND_TEXT}. Für Deutschland. Allgemeine Informationen, keine Rechts- oder Steuerberatung.</p>
      {seite.inhalt}

      <section className="werkzeug">
        <h2>Beträge ausrechnen lassen</h2>
        <p>Stunden, Fahrt und Material eintragen, der Generator rechnet Aufschlag und MwSt. aus. Das Rechnen ist kostenlos, das fertige PDF kostet einmalig {PREIS_TEXT}.</p>
        <a className="knopf" href={PFAD}>Zum Regiezettel-Generator</a>
      </section>

      <h2>Passt dazu</h2>
      <ul>
        {seite.verwandt.map(slug => {
          const r = findeRatgeber(slug)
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
