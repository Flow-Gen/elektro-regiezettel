import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BASIS, pfad } from '../../../../baukasten/format'
import { Rahmen } from '../../../../baukasten/rahmen'
import { findeWerkzeug } from '../../../../werkzeuge'

type Props = { params: Promise<{ werkzeug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = findeWerkzeug((await params).werkzeug)
  if (!w?.ratgeber) return {}
  const url = `${BASIS}${pfad(w)}/ratgeber`
  const { titel, beschreibung } = w.ratgeber.uebersicht
  return {
    title: titel,
    description: beschreibung,
    keywords: null,
    alternates: { canonical: url },
    openGraph: { title: titel, description: beschreibung, url, siteName: 'flow-gen.ai', locale: 'de_DE', type: 'website' },
  }
}

export default async function Uebersicht({ params }: Props) {
  const w = findeWerkzeug((await params).werkzeug)
  if (!w?.ratgeber) notFound()
  const { uebersicht, seiten } = w.ratgeber
  return (
    <Rahmen w={w}>
      <h1>{uebersicht.titel}</h1>
      <p>{uebersicht.einleitung}</p>
      <ul className="liste">
        {seiten.map(r => (
          <li key={r.slug}>
            <a href={`${pfad(w)}/${r.slug}`}>{r.ueberschrift}</a>
            <p>{r.beschreibung}</p>
          </li>
        ))}
      </ul>
    </Rahmen>
  )
}
