import type { ReactNode } from 'react'

// Diese Datei beschreibt, was ein Werkzeug ausmacht. Anleitung: README.md

/** Formulardaten: Texte, Zahlen, Haken und Listen (Tabellenzeilen). */
export type Zeile = Record<string, string | number> & { id: string }

/* ---------- Teil 1: Formular und Texte (läuft auch im Browser) ---------- */

export interface Feld {
  feld: string
  label: string
  /** Ohne Angabe ein einzeiliger Text */
  typ?: 'text' | 'langtext' | 'zahl' | 'datum' | 'auswahl' | 'haken' | 'unterschrift'
  platzhalter?: string
  /** Schrittweite bei Zahlen */
  schritt?: number
  /** Kleiner Hinweis unter einem Haken */
  hinweis?: string
  /** Bei typ "unterschrift": in dieses Feld kommt beim Unterschreiben das Datum */
  datumFeld?: string
  /** Möglichkeiten bei typ "auswahl" */
  optionen?: string[]
  /** Über die ganze Breite */
  breit?: boolean
}

export interface FeldAbschnitt {
  titel: string
  /** Nur zeigen, wenn dieser Haken gesetzt ist */
  nurWenn?: string
  /** Nach der Unterschrift (Definition.sperre) nicht mehr änderbar */
  gesperrt?: boolean
  /** Felder nebeneinander am Rechner. Auf dem Handy rücken sie von selbst untereinander. */
  spalten: 1 | 2 | 3 | 4
  felder: Feld[]
}

export interface Spalte {
  feld: string
  titel: string
  typ?: 'text' | 'zahl' | 'zeit'
  /** Nur zeigen, wenn dieser Haken gesetzt ist. Solche Spalten (z. B. Preise) bleiben auch nach der Unterschrift änderbar. */
  nurWenn?: string
  /** Breite am Rechner, z. B. "1fr" oder "80px". Die erste Spalte steht auf dem Handy in einer eigenen Zeile. */
  breite: string
  platzhalter?: string
  schritt?: number
}

export interface ListenAbschnitt {
  titel: string
  nurWenn?: string
  gesperrt?: boolean
  /** Name der Liste in den Formulardaten */
  liste: string
  spalten: Spalte[]
  /** Inhalt einer neu hinzugefügten Zeile */
  neueZeile: Record<string, string | number>
  hinzufuegen: string
}

export interface Kalkulation {
  zeilen: [label: string, wert: string][]
  gesamt: [label: string, wert: string]
}

/** Was jedes Werkzeug braucht, egal wie seine Seite aussieht. */
export interface Grunddaten {
  /** Letzter Teil der Adresse: flow-gen.ai/handwerk/<slug>. Nach dem Start nicht mehr ändern. */
  slug: string
  /** "entwurf" ist nur in der Vorschau sichtbar, nie auf flow-gen.ai. Erst nach Freigabe auf "live" stellen. */
  status: 'entwurf' | 'live'
  /** Anzeige und Abbuchung nutzen beide diesen Wert. */
  preisCent: number
  /** So heißt der Kauf bei Stripe und auf der Quittung. */
  produktname: string
  /** Name für Links, z. B. "Regiezettel-Generator" */
  kurzname: string
  suche: {
    titel: string
    beschreibung: string
    stichworte: string
    /** Kurzfassung für geteilte Links und Suchmaschinen */
    kurztitel: string
    teilen: string
    schema: string
  }
}

/**
 * Werkzeug mit eigener Seite, z. B. mit verschachtelten Listen. Ein Kauf schaltet es dauerhaft frei.
 * Die Daten und das PDF bleiben im Browser, an den Server geht nur die Kaufnummer.
 */
export interface Freischalt extends Grunddaten {
  freischaltung: true
}

/** Werkzeug mit dem Standardformular: ein Kauf gilt für einen Beleg. */
export interface Definition<D extends object = any> extends Grunddaten {
  freischaltung?: false
  /** Anfang des Dateinamens, z. B. "Regiezettel" */
  dateiname: string
  /** Belegnummer: eine Zahlung gilt für eine Nummer. */
  nummer: { feld: keyof D & string; praefix: string }
  /** Ist dieses Unterschriftsfeld ausgefüllt, sind alle Abschnitte mit gesperrt: true zu. */
  sperre?: keyof D & string
  /** Wichtige Angaben, die noch fehlen. Wird vor dem Kauf und vor der Unterschrift (sperre) angezeigt. */
  fehlt?: (daten: D) => { ziel: string; text: string }[]
  /** Dieses Feld startet mit dem heutigen Datum. */
  datumHeute?: keyof D & string
  /** Name der Zwischenspeicher im Browser. Ohne Angabe der slug. */
  speicher?: string
  kopf: { symbol: string; zeile: string; titel: string[]; text: string; merkmale: string[] }
  kauf: { titel: string[]; text: string; punkte: string[] }
  texte: {
    /** Überschrift über dem dunklen Kasten */
    kasten: string
    /** Überschrift der Vorschau, z. B. "Dein Regiezettel" */
    fertig: string
    /** z. B. "Neuen Regiezettel beginnen" */
    neu: string
  }
  startwerte: D
  /** Was bei "neu beginnen" geleert wird. Der Rest bleibt stehen. */
  beiNeu: Partial<D>
  abschnitte: (FeldAbschnitt | ListenAbschnitt)[]
  /** Weglassen, wenn das Werkzeug nichts ausrechnet. */
  kalkulation?: (daten: D) => Kalkulation
}

/* ---------- Teil 2: PDF und Ratgeber (läuft nur auf dem Server) ---------- */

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

export interface RatgeberBereich {
  /** Stand der Inhalte (JJJJ-MM-TT). Nur ändern, wenn die Texte wirklich geprüft wurden. */
  stand: string
  uebersicht: { titel: string; beschreibung: string; einleitung: string }
  /** Kasten am Ende jeder Seite, der zum Werkzeug führt */
  kasten: { titel: string; text: string; knopf: string }
  /** Abschnitt unter dem Formular */
  links: { titel: string; auswahl: [slug: string, text: string][] }
  seiten: Ratgeber[]
}

type Zusatz = {
  ratgeber?: RatgeberBereich
  /** Kostenlose PDF-Dateien, erreichbar unter <Adresse des Werkzeugs>/<Dateiname>.pdf */
  downloads?: Record<string, () => ArrayBuffer>
}
export type BelegWerkzeug<D extends object = any> = Definition<D> & Zusatz & {
  /** Mit vorschau kommt quer "VORSCHAU" auf jede Seite (an Beleg.fertig weitergeben). */
  pdf: (daten: D, vorschau?: boolean) => ArrayBuffer
}
export type Werkzeug<D extends object = any> = BelegWerkzeug<D> | (Freischalt & Zusatz)
