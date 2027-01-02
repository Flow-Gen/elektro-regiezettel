import type { ReactNode } from 'react'

/** Eine wichtige Angabe, die noch fehlt. ziel ist der Name des Felds oder der Liste. */
export type Luecke = { ziel: string; text: string }

function springe(ziel: string) {
  const ort = document.querySelector(`[data-feld="${ziel}"]`)
  ort?.scrollIntoView({ block: 'center' })
  ort?.querySelector<HTMLElement>('input, textarea, select, button')?.focus({ preventScroll: true })
}

export function Fehlt({ luecken, titel, children }: { luecken: Luecke[]; titel: string; children?: ReactNode }) {
  if (!luecken.length) return null
  return (
    <div className="tool-fehlt" role="alert">
      <strong>{titel}</strong>
      <ul>
        {luecken.map(l => (
          <li key={l.ziel}><a href={`#${l.ziel}`} onClick={e => { e.preventDefault(); springe(l.ziel) }}>{l.text} →</a></li>
        ))}
      </ul>
      {children}
    </div>
  )
}
