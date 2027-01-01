import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'

/** Leere Regiezettel-Vorlage zum Ausdrucken, DIN A4, eine Seite. */
export function erstelleVorlage(): ArrayBuffer {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const links = 15, rechts = 195, mitte = 107
  doc.setProperties({ title: 'Regiezettel-Vorlage', author: 'flow-gen.ai' })
  doc.setLineWidth(0.2)
  doc.setDrawColor(90)

  const feld = (name: string, x: number, bis: number, y: number) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(name, x, y)
    doc.line(x + doc.getTextWidth(name) + 2, y + 0.8, bis, y + 0.8)
  }
  const titel = (text: string, y: number) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(text, links, y)
  }
  const tabelle = (y: number, kopf: string[], zeilen: number, breiten: number[]) => {
    autoTable(doc, {
      startY: y, head: [kopf], body: Array.from({ length: zeilen }, () => kopf.map(() => '')),
      theme: 'grid', margin: { left: links, right: 210 - rechts },
      styles: { lineColor: 90, lineWidth: 0.2, minCellHeight: 7.2, fontSize: 8.5 },
      headStyles: { fillColor: 235, textColor: 20, fontStyle: 'bold', minCellHeight: 6 },
      columnStyles: Object.fromEntries(breiten.map((cellWidth, i) => [i, { cellWidth }])),
    })
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('Regiezettel', links, 20)
  feld('Nr.', 120, 150, 20)
  feld('Datum', 155, rechts, 20)

  feld('Betrieb', links, 102, 31)
  feld('Auftraggeber', mitte, rechts, 31)
  feld('Anschrift', links, 102, 39)
  feld('Anschrift', mitte, rechts, 39)
  feld('Telefon', links, 102, 47)
  feld('Baustelle', mitte, rechts, 47)
  feld('Angeordnet von (Name, Funktion)', links, 140, 55)
  feld('am', 145, rechts, 55)

  titel('Ausgeführte Arbeiten', 66)
  for (let y = 74; y <= 98; y += 8) doc.line(links, y, rechts, y)

  titel('Arbeitszeit', 107)
  tabelle(109, ['Name, Qualifikation', 'Beginn', 'Ende', 'Pause', 'Stunden'], 4, [88, 23, 23, 23, 23])

  feld('Fahrtzeit gesamt (Min.)', links, 102, 153)
  feld('Kilometer gesamt', mitte, rechts, 153)

  titel('Material, Geräte, Sonstiges', 163)
  tabelle(165, ['Bezeichnung', 'Menge', 'Einheit'], 9, [130, 25, 25])

  feld('Bemerkungen', links, rechts, 247)

  doc.line(links, 272, 95, 272)
  doc.line(115, 272, rechts, 272)
  doc.setFontSize(8)
  doc.text('Datum, Unterschrift Monteur', links, 276)
  doc.text('Datum, Name und Unterschrift Auftraggeber', 115, 276)
  doc.setTextColor(110)
  doc.setFontSize(7)
  doc.text('Kostenlose Vorlage von flow-gen.ai/handwerk/elektro-regiezettel', links, 288)

  return doc.output('arraybuffer')
}
