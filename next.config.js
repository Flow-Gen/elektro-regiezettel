// Alle Werkzeuge laufen in dieser einen App unter /handwerk/<werkzeug>.
// Besucher kommen über https://flow-gen.ai, die Homepage leitet /handwerk/... hierher weiter.
// https://elektro-regiezettel.vercel.app ist dieselbe App ohne Umweg.

// Der Regiezettel lag früher allein hier, und zwar ohne Pfad davor (/, /ratgeber, /api/kauf ...).
// So fragt ihn die bisherige Weiterleitung der Homepage noch an, und so ist auch der Stripe-Webhook
// erreichbar. Diese alten Adressen müssen weiter funktionieren.
const REGIEZETTEL = '/handwerk/elektro-regiezettel'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Skripte werden unter einem Pfad geladen, den die Homepage schon immer hierher weiterleitet.
  assetPrefix: process.env.NODE_ENV === 'production' ? REGIEZETTEL : undefined,
  serverExternalPackages: ['jspdf', 'jspdf-autotable'],
  async rewrites() {
    return {
      // Die Regeln werden der Reihe nach alle angewendet, das Ergebnis der einen geht in die nächste.
      beforeFiles: [
        { source: '/', destination: REGIEZETTEL },
        {
          source: '/:erster((?!(?:handwerk|downloads|seitenliste|_next|_vercel)(?:/|$))[^/]+)/:rest*',
          destination: `${REGIEZETTEL}/:erster/:rest*`,
        },
        { source: `${REGIEZETTEL}/_next/:path*`, destination: '/_next/:path*' },
        { source: `${REGIEZETTEL}/api/webhook`, destination: '/api/webhook' },
        { source: '/handwerk/:werkzeug/sitemap.xml', destination: '/seitenliste/:werkzeug' },
        { source: '/handwerk/:werkzeug/:datei([^/]+\\.pdf)', destination: '/downloads/:werkzeug/:datei' },
      ],
    }
  },
}
module.exports = nextConfig
