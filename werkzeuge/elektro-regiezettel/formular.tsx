'use client'

import type { ReactNode } from 'react'
import { Generator } from '../../baukasten/generator'
import { definition } from './definition'

export default function Formular({ children }: { children?: ReactNode }) {
  return <Generator def={definition}>{children}</Generator>
}
