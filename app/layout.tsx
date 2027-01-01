import type { Metadata } from 'next'
import '../baukasten/baukasten.css'

// Titel und Beschreibung kommen je Werkzeug aus app/handwerk/[werkzeug]/layout.tsx
export const metadata: Metadata = { title: 'flow-gen.ai' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700;800&family=Barlow:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, padding: 0, background: '#F5F0E8' }}>
        {children}
      </body>
    </html>
  )
}
