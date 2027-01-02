'use client'

import dynamic from 'next/dynamic'
import type { ComponentType, ReactNode } from 'react'

// Getrennt geladen, damit der Browser nur das Formular des geöffneten Werkzeugs holt.
const FORMULARE: Record<string, ComponentType<{ children?: ReactNode }>> = {
  'elektro-regiezettel': dynamic(() => import('./elektro-regiezettel/formular')),
  'rauchmelder-wartung': dynamic(() => import('./rauchmelder-wartung/formular')),
  'muster': dynamic(() => import('./muster/formular')),
}

export function Formular({ slug, children }: { slug: string; children: ReactNode }) {
  const F = FORMULARE[slug]
  if (!F) throw new Error(`Das Werkzeug "${slug}" fehlt in werkzeuge/formulare.tsx`)
  return <F>{children}</F>
}
