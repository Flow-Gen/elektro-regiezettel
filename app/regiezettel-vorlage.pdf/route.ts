import { erstelleVorlage } from '../../lib/vorlage'

// Wird einmal beim Bauen erzeugt und danach als fertige Datei ausgeliefert.
export const dynamic = 'force-static'

export function GET() {
  return new Response(erstelleVorlage(), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="Regiezettel-Vorlage.pdf"',
    },
  })
}
