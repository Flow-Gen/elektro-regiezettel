'use client'

import { useId, useState } from 'react'
import { fmtEur } from '../../../baukasten/format'

function Zahl({ label, wert, setze, schritt = 1 }: { label: string; wert: string; setze: (v: string) => void; schritt?: number }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="number" inputMode="decimal" min={0} step={schritt} value={wert} onChange={e => setze(e.target.value)} />
    </div>
  )
}

const n = (v: string) => Math.max(0, parseFloat(v) || 0)

export function StundensatzRechner() {
  const [kosten, setKosten] = useState('210000')
  const [monteure, setMonteure] = useState('3')
  const [stunden, setStunden] = useState('1260')
  const [gewinn, setGewinn] = useState('10')
  const summe = n(monteure) * n(stunden)
  const selbstkosten = summe ? n(kosten) / summe : 0
  return (
    <div className="rechner">
      <div className="felder">
        <Zahl label="Jahreskosten gesamt (€)" wert={kosten} setze={setKosten} schritt={1000} />
        <Zahl label="Monteure" wert={monteure} setze={setMonteure} />
        <Zahl label="Verrechenbare Stunden je Monteur" wert={stunden} setze={setStunden} schritt={10} />
        <Zahl label="Gewinnzuschlag (%)" wert={gewinn} setze={setGewinn} />
      </div>
      <output>
        {summe
          ? <>Kosten je Stunde: {fmtEur(selbstkosten)}<strong>Stundensatz netto: {fmtEur(selbstkosten * (1 + n(gewinn) / 100))}</strong></>
          : 'Bitte Monteure und Stunden eintragen.'}
      </output>
    </div>
  )
}

export function AnfahrtRechner() {
  const [km, setKm] = useState('12')
  const [minuten, setMinuten] = useState('20')
  const [monteure, setMonteure] = useState('1')
  const [satz, setSatz] = useState('60')
  const [kmSatz, setKmSatz] = useState('0.5')
  const zeit = (n(minuten) * 2 / 60) * n(monteure) * n(satz)
  const strecke = n(km) * 2 * n(kmSatz)
  return (
    <div className="rechner">
      <div className="felder">
        <Zahl label="Kilometer je Strecke" wert={km} setze={setKm} />
        <Zahl label="Minuten je Strecke" wert={minuten} setze={setMinuten} schritt={5} />
        <Zahl label="Monteure im Fahrzeug" wert={monteure} setze={setMonteure} />
        <Zahl label="Satz für Fahrtzeit (€ je Stunde)" wert={satz} setze={setSatz} />
        <Zahl label="Satz je Kilometer (€)" wert={kmSatz} setze={setKmSatz} schritt={0.05} />
      </div>
      <output>
        Zeit: {fmtEur(zeit)}, Kilometer: {fmtEur(strecke)}
        <strong>Anfahrt netto: {fmtEur(zeit + strecke)}</strong>
      </output>
    </div>
  )
}
