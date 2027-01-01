# Werkzeuge für Handwerker (flow-gen.ai/handwerk)

Ein Baukasten für kleine Bezahl-Werkzeuge: Formular ausfüllen, Ergebnis kostenlos sehen, PDF kaufen.
Alle Werkzeuge laufen in dieser einen Next.js-App. Ein neues Werkzeug braucht **nur neuen Inhalt**:
kein neues Vercel-Projekt, keine neuen Stripe-Schlüssel, keine Änderung an der Homepage.

| Ordner | Inhalt |
|---|---|
| `werkzeuge/<name>/` | Alles, was ein Werkzeug ausmacht: Felder, Texte, Preis, Berechnung, PDF, Ratgeber |
| `werkzeuge/muster/` | Kopiervorlage, zeigt jede Feldart einmal. Bleibt immer Entwurf. |
| `baukasten/` | Gemeinsame Teile: Formular, Handy-Ansicht, Bezahlung, PDF-Bausteine, Sitemap |
| `app/` | Adressen. Muss für neue Werkzeuge nicht angefasst werden. |
| `pruefung/` | Automatische Prüfung aller Werkzeuge |

## Neues Werkzeug

1. `cp -r werkzeuge/muster werkzeuge/<name>`. Der Name wird die Adresse: `flow-gen.ai/handwerk/<name>`.
2. `definition.ts` ausfüllen: `slug`, `preisCent`, Texte, Felder, Berechnung. Was es gibt, steht in `baukasten/typen.ts`.
3. `pdf.ts` aus den Bausteinen von `baukasten/pdf.ts` zusammensetzen.
4. `ratgeber.tsx` schreiben, mit Quelle für jede Aussage zu Recht, Normen oder Steuern. Ohne Ratgeber die Zeile in `index.ts` weglassen.
5. In `werkzeuge/index.ts` und `werkzeuge/formulare.tsx` je eine Zeile eintragen.
6. `npm run pruefe`

Übersicht, Bezahlung, Sitemap, Links zwischen den Werkzeugen und Handy-Ansicht entstehen von selbst.

## Werkzeug mit eigener Seite

Passt das Standardformular nicht (z. B. Haus, Wohnungen, Melder), bringt das Werkzeug seine eigene Seite mit:
`freischaltung: true` in der Definition, `formular.tsx` selbst geschrieben. Ein Kauf schaltet dann dauerhaft frei,
Daten und PDF bleiben im Browser (an den Server geht nur die Kaufnummer). Beispiel: `werkzeuge/rauchmelder-wartung/`,
die Prüfung dazu in `pruefung/rauchmelder.mjs`. Die Bezahlschranke steckt dabei im Browser und lässt sich
von Technikkundigen umgehen; das ist der Preis dafür, dass keine Mieterdaten übertragen werden.

## Entwurf und live

`status: 'entwurf'` heißt: nur in der Vercel-Vorschau sichtbar, auf flow-gen.ai gibt es die Seite nicht (404), kaufen geht auch nicht.
Erst wenn Helli das Werkzeug freigegeben hat, auf `status: 'live'` stellen. Was fachlich heikel ist, prüft vorher eine Fachkraft.
Nach dem Start den `slug` nicht mehr ändern, daran hängen Google-Adressen und Käufe.

## Prüfung

`npm run pruefe` baut die App und spielt für jedes Werkzeug im Browser durch: laden, ausfüllen, bezahlen, PDF holen,
Ratgeber und Links, Handy-Breite, Sitemap. Außerdem, dass unbezahlte, erstattete, abgelaufene und fremde Käufe kein PDF bekommen.
Stripe wird dabei ersetzt, es entsteht nie eine echte Zahlung. Braucht Playwright.
Mit `BILDER=<Ordner>` werden Bildschirmfotos und PDFs abgelegt.

## Bezahlung

Vor dem Kauf zeigt `/api/vorschau` dasselbe PDF mit "VORSCHAU" quer darüber (`baukasten/vorschau.tsx`).
Das Kauffenster öffnet sich nur auf Klick.

Eine Zahlung gilt für einen Beleg: Die Nummer kommt aus dem Kauf, alle anderen Angaben lassen sich 48 Stunden lang korrigieren.

1. Kaufen: Die Eingaben werden im Browser gemerkt, es geht zu Stripe.
2. Zurück mit `?session_id=...`: `/api/kauf` fragt Stripe, ob bezahlt, nicht erstattet und jünger als 48 Stunden.
3. PDF-Knopf: `/api/pdf` prüft noch einmal und erzeugt das PDF auf dem Server.

Zu welchem Werkzeug ein Kauf gehört, steht bei Stripe in `metadata.niche_id`.
In Vercel sind `STRIPE_SECRET_KEY` und `STRIPE_WEBHOOK_SECRET` hinterlegt. Der Webhook (`/api/webhook`) schreibt nur ein Protokoll.

## Adressen und Sitemap

Die Homepage (Repo `flow-gen-homepage`, `vercel.json`) leitet `/handwerk/...` und `/sitemap.xml` hierher.
`https://flow-gen.ai/sitemap.xml` enthält die Homepage und alle Werkzeuge mit `status: 'live'`, samt Ratgebern.
Neue Seiten der Homepage werden in `baukasten/sitemap.ts` eingetragen.

Der Regiezettel lag früher allein hier, ohne Pfad davor. Diese alten Adressen hält `next.config.js` am Leben.

## Lokal starten

`npm install`, dann `npm run dev` und http://localhost:3000/handwerk/muster öffnen. Zum Bezahlen `.env.local` mit `STRIPE_SECRET_KEY` (sk_test_...).
