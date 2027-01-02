import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import { heuteText } from './format'

const W = 210, H = 297, RAND = 18
/** Tiefster Punkt für Inhalt, darunter steht die Fußzeile. */
const UNTEN = 280
const DUNKEL: [number, number, number] = [26, 26, 26]
const GELB: [number, number, number] = [245, 197, 24]

/**
 * Bausteine für das PDF eines Werkzeugs, DIN A4. Jeder Baustein setzt unter dem vorigen an
 * und beginnt eine neue Seite, wenn der Platz nicht reicht. Beispiel: werkzeuge/muster/pdf.ts
 */
export class Beleg {
  doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  private y = 40

  constructor(k: { firma: string; anschrift: string[]; titel: string; nummer?: string; datum: string; logo?: string }) {
    const { doc } = this
    doc.setFillColor(...DUNKEL)
    doc.rect(0, 0, W, 28, 'F')
    doc.setFillColor(...GELB)
    doc.rect(0, 28, W, 2, 'F')

    let x = RAND
    if (k.logo) {
      // Weißes Feld, damit auch dunkle Logos auf dem dunklen Kopf lesbar sind
      const { width, height } = doc.getImageProperties(k.logo)
      const f = Math.min(28 / width, 18 / height)
      doc.setFillColor(255, 255, 255)
      doc.rect(RAND, 4, width * f + 2, 20, 'F')
      doc.addImage(k.logo, RAND + 1, 4 + (20 - height * f) / 2, width * f, height * f)
      x += width * f + 6
    }
    const platz = 136 - x
    const firma = k.firma || 'Ihre Firma'
    this.schrift(14, GELB, true)
    this.passend(firma, 14, platz)
    doc.text(firma, x, 12)
    this.schrift(8, 215)
    doc.text(k.anschrift.filter(Boolean).join('  ·  '), x, 20, { maxWidth: platz })
    this.schrift(14, 255, true)
    doc.text(k.titel.toUpperCase(), W - RAND, 12, { align: 'right' })
    this.schrift(9, 255)
    if (k.nummer) doc.text(`Nr. ${k.nummer}`, W - RAND, 18.5, { align: 'right' })
    doc.text(`Datum: ${k.datum ? k.datum.split('-').reverse().join('.') : heuteText()}`, W - RAND, 24, { align: 'right' })
  }

  private schrift(groesse: number, farbe: number | [number, number, number], fett = false) {
    this.doc.setFont('helvetica', fett ? 'bold' : 'normal')
    this.doc.setFontSize(groesse)
    if (typeof farbe === 'number') this.doc.setTextColor(farbe)
    else this.doc.setTextColor(...farbe)
  }

  /** Verkleinert lange Namen, damit sie nicht in den Nachbarbereich laufen. */
  private passend(text: string, groesse: number, maxBreite: number) {
    this.doc.setFontSize(groesse)
    const breite = this.doc.getTextWidth(text)
    if (breite > maxBreite) this.doc.setFontSize(Math.max(5, groesse * maxBreite / breite))
  }

  /** Neue Seite, wenn weniger als `hoehe` mm übrig sind */
  private platz(hoehe: number) {
    if (this.y + hoehe <= UNTEN) return
    this.doc.addPage()
    this.y = 20
  }

  private nachTabelle(abstand: number) {
    this.y = (this.doc as any).lastAutoTable.finalY + abstand
  }

  private titel(text: string, x = RAND) {
    this.schrift(7.5, 100, true)
    this.doc.text(text.toUpperCase(), x, this.y)
  }

  /** Zwei Adressen nebeneinander, darunter eine Linie */
  adressen(links: { titel: string; zeilen: string[] }, rechts: { titel: string; zeilen: string[] }) {
    const { doc } = this
    for (const [a, x, breite] of [[links, RAND, 84], [rechts, W / 2 + 4, 78]] as const) {
      this.titel(a.titel, x)
      this.schrift(9.5, DUNKEL)
      this.passend(a.zeilen[0] ?? '', 9.5, breite)
      doc.text(a.zeilen[0] || '—', x, this.y + 5)
      this.schrift(8.5, 80)
      a.zeilen.slice(1).forEach((z, i) => { if (z) doc.text(z, x, this.y + 10 + i * 5) })
    }
    this.y += 21 + 5 * Math.max(0, links.zeilen.length - 3, rechts.zeilen.length - 3)
    doc.setDrawColor(216, 208, 196)
    doc.setLineWidth(0.4)
    doc.line(RAND, this.y, W - RAND, this.y)
    this.y += 8
    return this
  }

  /** Liste aus Bezeichnung und Wert */
  werte(titel: string, zeilen: [string, string][]) {
    this.platz(Math.min(45, 10 + zeilen.length * 7))
    this.titel(titel)
    autoTable(this.doc, {
      startY: this.y + 2, head: [], body: zeilen,
      theme: 'plain', margin: { left: RAND, top: 20, bottom: H - UNTEN }, tableWidth: 100,
      styles: { fontSize: 8.5, cellPadding: { vertical: 1.2, horizontal: 0 }, textColor: DUNKEL },
      columnStyles: { 0: { cellWidth: 60, textColor: 80 }, 1: { cellWidth: 40, fontStyle: 'bold', halign: 'right' } },
    })
    this.nachTabelle(8)
    return this
  }

  /** Tabelle mit Kopfzeile. Breite in mm, ohne Angabe nimmt die Spalte den Rest. Ohne Zeilen entfällt sie. */
  tabelle(titel: string, spalten: { titel: string; breite?: number; rechts?: boolean; fett?: boolean }[], zeilen: string[][]) {
    if (!zeilen.length) return this
    this.platz(30)
    this.titel(titel)
    autoTable(this.doc, {
      startY: this.y + 3, head: [spalten.map(s => s.titel)], body: zeilen,
      theme: 'striped', margin: { left: RAND, right: RAND, top: 20, bottom: H - UNTEN },
      headStyles: { fillColor: DUNKEL, textColor: 255, fontSize: 7.5, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8.5, textColor: DUNKEL },
      columnStyles: Object.fromEntries(spalten.map((s, i) => [i, {
        cellWidth: s.breite ?? 'auto' as const,
        ...(s.rechts && { halign: 'right' as const }),
        ...(s.fett && { fontStyle: 'bold' as const }),
      }])),
      // Zahlenspalten: Überschrift steht über den Zahlen
      didParseCell: z => { if (z.section === 'head' && spalten[z.column.index]?.rechts) z.cell.styles.halign = 'right' },
    })
    this.nachTabelle(6)
    return this
  }

  /** Freier Text, bricht von selbst um. Ohne Text entfällt der ganze Abschnitt. */
  text(titel: string, inhalt: string) {
    if (!inhalt.trim()) return this
    this.platz(15)
    this.titel(titel)
    this.y += 5
    this.schrift(9, DUNKEL)
    for (const zeile of this.doc.splitTextToSize(inhalt.trim(), W - 2 * RAND) as string[]) {
      this.platz(0)
      this.schrift(9, DUNKEL)
      this.doc.text(zeile, RAND, this.y)
      this.y += 4.5
    }
    this.y += 5
    return this
  }

  /** Summen rechts unten mit dunklem Gesamtbalken. Bleibt mit den Unterschriften auf einer Seite. */
  summen(zeilen: [string, string][], gesamt: [string, string]) {
    const { doc } = this
    this.platz(Math.max(80, 48 + zeilen.length * 6.4))
    autoTable(doc, {
      startY: this.y, head: [], body: zeilen,
      theme: 'plain', margin: { left: W / 2, right: RAND },
      styles: { fontSize: 9, cellPadding: { vertical: 1.3, horizontal: 3 } },
      columnStyles: { 0: { textColor: 80 }, 1: { halign: 'right', fontStyle: 'bold', textColor: DUNKEL } },
    })
    this.nachTabelle(2)
    doc.setFillColor(...DUNKEL)
    doc.rect(W / 2, this.y, W / 2 - RAND, 11, 'F')
    this.schrift(10, GELB, true)
    doc.text(gesamt[0].toUpperCase(), W / 2 + 3, this.y + 7)
    doc.setTextColor(255)
    doc.text(gesamt[1], W - RAND - 3, this.y + 7, { align: 'right' })
    this.y += 18
    return this
  }

  /** Zwei Linien zum Unterschreiben nebeneinander */
  unterschriften(links: string, rechts: string, bilder: (string | undefined)[] = []) {
    this.platz(30)
    this.y += 21
    this.doc.setDrawColor(90)
    this.doc.setLineWidth(0.3)
    this.schrift(8, 80)
    for (const [x, name] of [[RAND, links], [W - RAND - 80, rechts]] as const) {
      const bild = bilder[x === RAND ? 0 : 1]
      if (bild) {
        // Seitenverhältnis behalten, höchstens 70 x 18 mm, unten auf der Linie
        const { width, height } = this.doc.getImageProperties(bild)
        const f = Math.min(70 / width, 18 / height)
        this.doc.addImage(bild, x, this.y - 1 - height * f, width * f, height * f)
      }
      this.doc.line(x, this.y, x + 80, this.y)
      this.doc.text(name, x, this.y + 4, { maxWidth: 80 })
    }
    this.y += 12
    return this
  }

  /** Quer über die Seite, damit die Vorschau nicht als fertiger Beleg taugt */
  private wasserzeichen() {
    const doc = this.doc as any
    doc.saveGraphicsState()
    doc.setGState(new doc.GState({ opacity: 0.16 }))
    this.schrift(64, DUNKEL, true)
    for (const y of [110, 190, 270]) doc.text('VORSCHAU', 45, y, { angle: 30 })
    doc.restoreGraphicsState()
  }

  /** Fußzeilen schreiben und fertiges PDF zurückgeben */
  fertig(adresse: string, hinweis?: string, vorschau = false): ArrayBuffer {
    const { doc } = this
    const seiten = doc.getNumberOfPages()
    this.schrift(7, 130)
    for (let i = 1; i <= seiten; i++) {
      doc.setPage(i)
      if (vorschau) this.wasserzeichen()
      this.schrift(7, 130)
      if (hinweis) doc.text(hinweis, RAND, 285.5)
      doc.text(`Erstellt mit flow-gen.ai${adresse}`, RAND, 290)
      doc.text(seiten > 1 ? `Seite ${i} von ${seiten}  ·  ${heuteText()}` : heuteText(), W - RAND, 290, { align: 'right' })
    }
    return doc.output('arraybuffer')
  }
}

const WIN1252 = /^[\x20-\x7E\xA0-\xFF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]$/u
const ERSATZ: Record<string, string> = { ł: 'l', Ł: 'L', đ: 'd', Đ: 'D', ı: 'i' }

/**
 * Die eingebaute PDF-Schrift kennt nur westeuropäische Zeichen (Windows-1252).
 * Ein einziges anderes Zeichen macht sonst die ganze Zeile unleserlich.
 */
function druckbar(text: string) {
  return text
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[\u2126\u03A9]/g, 'Ohm')
    .replace(/\u2300/g, 'Ø')
    .replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≈/g, 'ca.')
    .replace(/[łŁđĐı]/g, z => ERSATZ[z])
    .replace(/[\u2212\u2010\u2011]/g, '-')
    .replace(/[\u2000-\u200A\u202F]/g, ' ')
    .replace(/[\p{Extended_Pictographic}\u200B-\u200D\uFE0F]/gu, z => (WIN1252.test(z) ? z : ''))
    // Übrige Buchstaben ohne Akzent (ś wird s), Unbekanntes sichtbar als Fragezeichen
    .replace(/[^\n]/gu, z => {
      if (WIN1252.test(z)) return z
      const grund = z.normalize('NFD').replace(/\p{M}/gu, '')
      return WIN1252.test(grund) ? grund : '?'
    })
}

/** Wendet druckbar auf alle Texte an, auch in Tabellenzeilen. */
export function druckbareDaten<T>(wert: T): T {
  // Bilder (Unterschriften) bleiben, wie sie sind
  if (typeof wert === 'string') return (wert.startsWith('data:image/') ? wert : druckbar(wert)) as T
  if (Array.isArray(wert)) return wert.map(druckbareDaten) as T
  if (wert && typeof wert === 'object') {
    return Object.fromEntries(Object.entries(wert).map(([k, v]) => [k, druckbareDaten(v)])) as T
  }
  return wert
}
