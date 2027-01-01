import type { ReactNode } from 'react'

export interface Quelle { text: string; url: string }

export interface Ratgeber {
  slug: string
  /** Titel im Suchergebnis, möglichst unter 60 Zeichen */
  titel: string
  /** Beschreibung im Suchergebnis, möglichst unter 155 Zeichen */
  beschreibung: string
  ueberschrift: string
  /** Kurze Antwort ganz oben auf der Seite */
  kurz: ReactNode
  inhalt: ReactNode
  quellen: Quelle[]
  /** Slugs verwandter Seiten */
  verwandt: string[]
}
