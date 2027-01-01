import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import { heuteText } from './format'

const W = 210, H = 297, RAND = 18
const DUNKEL: [number, number, number] = [26, 26, 26]
const GELB: [number, number, number] = [245, 197, 24]

/**
 * Bausteine für das PDF eines Werkzeugs, DIN A4. Jeder Baustein setzt unter dem vorigen an
 * und beginnt eine neue Seite, wenn der Platz nicht reicht. Beispiel: werkzeuge/muster/pdf.ts
 */
export class Beleg {
  doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  private y = 40

  constructor(k: { firma: string; anschrift: string[]; titel: string; nummer: string; datum: string }) {
    const { doc } = this
    doc.setFillColor(245, 240, 232)
    doc.rect(0, 0, W, H, 'F')
    doc.setFillColor(...DUNKEL)
    doc.rect(0, 0, W, 28, 'F')
    doc.setFillColor(...GELB)
    doc.rect(0, 28, W, 2, 'F')

    this.schrift(14, GELB, true)
    doc.text(k.firma || 'Ihre Firma', RAND, 12)
    this.schrift(7.5, 153)
    doc.text(k.anschrift.filter(Boolean).join('  ·  '), RAND, 20)
    this.schrift(9, 100, true)
    doc.text(k.titel.toUpperCase(), W - RAND, 12, { align: 'right' })
    doc.setFontSize(7)
    doc.text(`Nr. ${k.nummer}`, W - RAND, 19, { align: 'right' })
    doc.text(`Datum: ${k.datum ? new Date(k.datum).toLocaleDateString('de-DE') : heuteText()}`, W - RAND, 24, { align: 'right' })
  }

  private schrift(groesse: number, farbe: number | [number, number, number], fett = false) {
    this.doc.setFont('helvetica', fett ? 'bold' : 'normal')
    this.doc.setFontSize(groesse)
    if (typeof farbe === 'number') this.doc.setTextColor(farbe)
    else this.doc.setTextColor(...farbe)
  }

  /** Neue Seite, wenn weniger als `hoehe` mm übrig sind */
  private platz(hoehe: number) {
    if (this.y + hoehe <= H - 16) return
    this.doc.addPage()
    this.y = 20
  }

  private nachTabelle(abstand: number) {
    this.y = (this.doc as any).lastAutoTable.finalY + abstand
  }

  private titel(text: string) {
    this.platz(20)
    this.schrift(7, 136, true)
    this.doc.text(text.toUpperCase(), RAND, this.y)
  }

  /** Zwei Adressen nebeneinander, darunter eine Linie */
  adressen(links: { titel: string; zeilen: string[] }, rechts: { titel: string; zeilen: string[] }) {
    const { doc } = this
    for (const [a, x] of [[links, RAND], [rechts, W / 2 + 4]] as const) {
      this.schrift(7, 136, true)
      doc.text(a.titel.toUpperCase(), x, this.y)
      this.schrift(9.5, DUNKEL)
      doc.text(a.zeilen[0] || '—', x, this.y + 5)
      this.schrift(8.5, 80)
      a.zeilen.slice(1).forEach((z, i) => { if (z) doc.text(z, x, this.y + 10 + i * 5) })
    }
    this.y += 27
    doc.setDrawColor(216, 208, 196)
    doc.setLineWidth(0.4)
    doc.line(RAND, this.y, W - RAND, this.y)
    this.y += 8
    return this
  }

  /** Liste aus Bezeichnung und Wert */
  werte(titel: string, zeilen: [string, string][]) {
    this.titel(titel)
    autoTable(this.doc, {
      startY: this.y + 6, head: [], body: zeilen,
      theme: 'plain', margin: { left: RAND, right: RAND },
      styles: { fontSize: 8.5, cellPadding: 1.8, textColor: DUNKEL },
      columnStyles: { 0: { cellWidth: 60, textColor: 80 }, 1: { cellWidth: 40, fontStyle: 'bold', halign: 'right' } },
    })
    this.nachTabelle(8)
    return this
  }

  /** Tabelle mit Kopfzeile. Breite in mm, ohne Angabe nimmt die Spalte den Rest. */
  tabelle(titel: string, spalten: { titel: string; breite?: number; rechts?: boolean; fett?: boolean }[], zeilen: string[][]) {
    this.titel(titel)
    autoTable(this.doc, {
      startY: this.y + 4, head: [spalten.map(s => s.titel)], body: zeilen,
      theme: 'striped', margin: { left: RAND, right: RAND },
      headStyles: { fillColor: DUNKEL, textColor: 153, fontSize: 7, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8.5, textColor: DUNKEL },
      columnStyles: Object.fromEntries(spalten.map((s, i) => [i, {
        cellWidth: s.breite ?? 'auto' as const,
        ...(s.rechts && { halign: 'right' as const }),
        ...(s.fett && { fontStyle: 'bold' as const }),
      }])),
    })
    this.nachTabelle(8)
    return this
  }

  /** Freier Text, bricht von selbst um. Ohne Text entfällt der ganze Abschnitt. */
  text(titel: string, inhalt: string) {
    if (!inhalt.trim()) return this
    this.titel(titel)
    this.y += 6
    this.schrift(9, DUNKEL)
    for (const zeile of this.doc.splitTextToSize(inhalt, W - 2 * RAND) as string[]) {
      this.platz(5)
      this.schrift(9, DUNKEL)
      this.doc.text(zeile, RAND, this.y)
      this.y += 4.5
    }
    this.y += 6
    return this
  }

  /** Summen rechts unten mit dunklem Gesamtbalken */
  summen(zeilen: [string, string][], gesamt: [string, string]) {
    const { doc } = this
    // Summenblock nicht über den Seitenrand laufen lassen
    if (this.y > 260 - zeilen.length * 7) {
      doc.addPage()
      this.y = 20
    }
    autoTable(doc, {
      startY: this.y, head: [], body: zeilen,
      theme: 'plain', margin: { left: W / 2, right: RAND },
      styles: { fontSize: 9, cellPadding: 1.8 },
      columnStyles: { 0: { textColor: 100 }, 1: { halign: 'right', fontStyle: 'bold', textColor: DUNKEL } },
    })
    this.nachTabelle(2)
    doc.setFillColor(...DUNKEL)
    doc.rect(W / 2, this.y, W / 2 - RAND, 10, 'F')
    this.schrift(9, GELB, true)
    doc.text(gesamt[0].toUpperCase(), W / 2 + 3, this.y + 6.5)
    doc.setTextColor(255)
    doc.text(gesamt[1], W - RAND - 1, this.y + 6.5, { align: 'right' })
    this.y += 20
    return this
  }

  /** Linien zum Unterschreiben, eine oder zwei nebeneinander */
  unterschriften(...namen: [string] | [string, string]) {
    this.platz(28)
    this.y += 18
    this.doc.setDrawColor(90)
    this.doc.setLineWidth(0.2)
    namen.forEach((name, i) => {
      const x = i === 0 ? RAND : W / 2 + 4
      this.doc.line(x, this.y, x + 79, this.y)
      this.schrift(7.5, 80)
      this.doc.text(name, x, this.y + 4)
    })
    this.y += 12
    return this
  }

  /** Fußzeile schreiben und fertiges PDF zurückgeben */
  fertig(adresse: string): ArrayBuffer {
    this.schrift(7, 180)
    this.doc.text(`Erstellt mit flow-gen.ai${adresse}`, RAND, 290)
    this.doc.text(heuteText(), W - RAND, 290, { align: 'right' })
    return this.doc.output('arraybuffer')
  }
}
