import type { ReactNode } from 'react'
import { PFAD } from '../lib/regiezettel'
import './ratgeber.css'

/** Kopf und Fuß für alle Ratgeber-Seiten. */
export function Rahmen({ children }: { children: ReactNode }) {
  return (
    <div className="rg">
      <header className="rg-kopf">
        <a href={PFAD}>Regiezettel-Generator</a>
        <a href={`${PFAD}/ratgeber`}>Ratgeber</a>
      </header>
      <main>{children}</main>
      <Fuss />
    </div>
  )
}

export function Fuss() {
  return (
    <footer className="rg-fuss">
      <a href="https://flow-gen.ai/impressum">Impressum</a>
      <a href="https://flow-gen.ai/datenschutz">Datenschutz</a>
      <a href="https://flow-gen.ai/agb">AGB</a>
    </footer>
  )
}
