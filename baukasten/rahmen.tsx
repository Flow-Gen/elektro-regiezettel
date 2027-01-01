import type { ReactNode } from 'react'
import { pfad } from './format'
import type { Werkzeug } from './typen'

/** Kopf und Fuß für alle Ratgeber-Seiten. */
export function Rahmen({ w, children }: { w: Werkzeug; children: ReactNode }) {
  return (
    <div className="rg">
      <header className="rg-kopf">
        <a href={pfad(w)}>{w.kurzname}</a>
        <a href={`${pfad(w)}/ratgeber`}>Ratgeber</a>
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
