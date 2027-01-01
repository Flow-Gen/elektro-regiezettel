# ⚡ Elektro-Regiezettel Generator
**flow-gen.ai/handwerk/elektro-regiezettel**

Vollständiges Next.js Micro-Tool — Regiezettel für Elektriker kalkulieren & als PDF exportieren.

---

## 🚀 In 10 Minuten live auf Vercel

### Schritt 1 — Preis

Ein Stripe-Produkt ist nicht nötig. Der Preis steht in `lib/regiezettel.ts` (`PREIS_CENT`, `PREIS_TEXT`)
und gilt für Anzeige und Abbuchung zugleich.

### Schritt 2 — Stripe Webhook einrichten (2 Min.)

https://dashboard.stripe.com/webhooks/create

```
Endpoint URL:  https://DEINE-URL.vercel.app/api/webhook
Events:        checkout.session.completed
               charge.refunded
```

→ Kopiere den **Webhook Secret** (beginnt mit `whsec_...`)

### Schritt 3 — Auf Vercel deployen (3 Min.)

```bash
# Projekt auf GitHub pushen
git init && git add . && git commit -m "Initial commit"
git remote add origin https://github.com/DEIN-USER/elektro-regiezettel
git push -u origin main

# Dann auf vercel.com: "Add New Project" → GitHub-Repo wählen
```

### Schritt 4 — Environment Variables in Vercel (2 Min.)

Im Vercel Dashboard unter Settings → Environment Variables:

```
STRIPE_SECRET_KEY              sk_live_XXXX
STRIPE_WEBHOOK_SECRET          whsec_XXXX
```

### Schritt 5 — Adresse

Das Tool läuft unter `elektro-regiezettel.vercel.app` und unter `flow-gen.ai/handwerk/elektro-regiezettel`.
Die Homepage leitet dorthin weiter und schneidet den Pfad ab (`vercel.json` der Homepage).
Der Pfad steht in `next.config.js` und `lib/regiezettel.ts` und muss in beiden gleich sein.

---

## 📁 Projektstruktur

```
app/
├── layout.tsx                  # SEO-Metadaten, Schema.org, Fonts
├── page.tsx                    # Das Tool + Kalkulator + Paywall
└── api/
    ├── create-checkout/        # Stripe Checkout Session erstellen
    ├── kauf/                   # Prüft bei Stripe, ob ein Kauf gültig ist
    ├── pdf/                    # Prüft den Kauf und erzeugt das PDF
    └── webhook/                # Stripe Webhook (nur Protokoll)
lib/
├── regiezettel.ts              # Preis, Gültigkeit, Berechnung, Eingabeprüfung
├── pdf.ts                      # PDF-Layout (läuft nur auf dem Server)
└── stripe.ts                   # Stripe-Zugang und Kaufprüfung
```

---

## 💳 Payment Flow

```
User füllt Formular aus
        ↓
"Kostenlose Vorschau" → Brutto angezeigt → 2s → Paywall erscheint
        ↓
"Jetzt kaufen" → Eingaben werden im Browser gemerkt → Stripe Checkout
        ↓
Zahlung erfolgreich → zurück zum Tool mit ?session_id=...
        ↓
/api/kauf fragt Stripe: bezahlt, nicht erstattet, jünger als 48 Stunden?
        ↓
PDF-Button → /api/pdf prüft noch einmal und erzeugt das PDF auf dem Server
```

Eine Zahlung gilt für einen Regiezettel: Die Nummer kommt aus dem Kauf, alle anderen
Angaben lassen sich 48 Stunden lang korrigieren.

---

## 🔧 Lokale Entwicklung

```bash
npm install
# .env.local anlegen mit STRIPE_SECRET_KEY (sk_test_...) und STRIPE_WEBHOOK_SECRET
npm run dev
# → http://localhost:3000
```

Für lokale Webhook-Tests:
```bash
npm install -g stripe
stripe listen --forward-to localhost:3000/api/webhook
```

---

## 📊 Flywheel-Metriken

- **Ziel-MRR Monat 1:** 50–150 € (13–39 Verkäufe)
- **API-Kosten:** ~0 € (PDF entsteht ohne KI)
- **Flywheel-Ratio:** Theoretisch ∞ (keine laufenden API-Kosten)
- **Break-Even:** 1 Verkauf = ROI positiv

---

## 🗺️ pSEO-Erweiterung (nächster Schritt)

URL-Struktur für 200 weitere Pages:
```
/handwerk/elektro-regiezettel/berlin
/handwerk/elektro-regiezettel/münchen
/handwerk/elektro-regiezettel/hamburg
/handwerk/elektro-regiezettel/kleinbetrieb
/handwerk/elektro-regiezettel/excel-alternative
/handwerk/elektro-regiezettel/kostenlos
```
→ Jede Page lädt dasselbe Tool, andere Meta-Title/Description

---

Gebaut mit: Next.js · Stripe · jsPDF · flow-gen.ai
