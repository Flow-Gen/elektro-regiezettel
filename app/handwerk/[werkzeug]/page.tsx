import { notFound } from 'next/navigation'
import { WerkzeugLinks } from '../../../baukasten/tool-links'
import { findeWerkzeug } from '../../../werkzeuge'
import { Formular } from '../../../werkzeuge/formulare'

export default async function WerkzeugSeite({ params }: { params: Promise<{ werkzeug: string }> }) {
  const w = findeWerkzeug((await params).werkzeug)
  if (!w) notFound()
  return <Formular slug={w.slug}><WerkzeugLinks w={w} /></Formular>
}
