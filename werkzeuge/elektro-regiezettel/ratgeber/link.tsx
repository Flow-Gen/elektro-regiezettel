import type { ReactNode } from 'react'
import { PFAD } from '../definition'

/** Link auf eine andere Ratgeber-Seite, immer mit dem öffentlichen Pfad davor. */
export const L = ({ zu, children }: { zu: string; children: ReactNode }) => <a href={`${PFAD}/${zu}`}>{children}</a>
