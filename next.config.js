// Das Tool läuft unter zwei Adressen:
//   https://flow-gen.ai/handwerk/elektro-regiezettel  (Homepage leitet weiter und schneidet den Pfad ab)
//   https://elektro-regiezettel.vercel.app
// Damit Skripte und API-Aufrufe unter beiden ankommen, hängt überall derselbe Pfad davor,
// und das Tool nimmt ihn selbst wieder ab.
// Muss mit PFAD in lib/regiezettel.ts übereinstimmen.
const PFAD = '/handwerk/elektro-regiezettel'

/** @type {import('next').NextConfig} */
const nextConfig = {
  assetPrefix: process.env.NODE_ENV === 'production' ? PFAD : undefined,
  serverExternalPackages: ['jspdf', 'jspdf-autotable'],
  async rewrites() {
    return [
      { source: PFAD, destination: '/' },
      { source: `${PFAD}/:path*`, destination: '/:path*' },
    ]
  },
}
module.exports = nextConfig
