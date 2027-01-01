import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import { calcErgebnis, fmtEur, todayStr, type RegieDaten } from './regiezettel'

/** Erzeugt das PDF. Läuft nur auf dem Server, nachdem die Zahlung geprüft wurde. */
export function erstellePdf(data: RegieDaten): ArrayBuffer {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const W = 210, margin = 18

  doc.setFillColor(245, 240, 232)
  doc.rect(0, 0, W, 297, 'F')
  doc.setFillColor(26, 26, 26)
  doc.rect(0, 0, W, 28, 'F')
  doc.setFillColor(245, 197, 24)
  doc.rect(0, 28, W, 2, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(245, 197, 24)
  doc.text(data.firmaName || 'Ihre Firma', margin, 12)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(153, 153, 153)
  doc.text([data.firmaStrasse, data.firmaPlzOrt, data.firmaTel].filter(Boolean).join('  ·  '), margin, 20)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(100, 100, 100)
  doc.text('REGIEZETTEL', W - margin, 12, { align: 'right' })
  doc.setFontSize(7)
  doc.text(`Nr. ${data.auftragNr}`, W - margin, 19, { align: 'right' })
  doc.text(`Datum: ${data.datum ? new Date(data.datum).toLocaleDateString('de-DE') : todayStr()}`, W - margin, 24, { align: 'right' })

  const ergebnis = calcErgebnis(data)

  let y = 40
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.setTextColor(136, 136, 136)
  doc.text('AUFTRAGGEBER', margin, y)
  doc.text('AUSFÜHRENDES UNTERNEHMEN', W/2 + 4, y)
  y += 5
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(26, 26, 26)
  doc.text(data.kundeName || '—', margin, y)
  doc.text(data.firmaName || '—', W/2 + 4, y)
  doc.setFontSize(8.5)
  doc.setTextColor(80, 80, 80)
  if (data.kundeStrasse) doc.text(data.kundeStrasse, margin, y + 5)
  if (data.kundePlzOrt)  doc.text(data.kundePlzOrt, margin, y + 10)

  y += 22
  doc.setDrawColor(216, 208, 196)
  doc.setLineWidth(0.4)
  doc.line(margin, y, W - margin, y)

  y += 8
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.setTextColor(136, 136, 136)
  doc.text('ARBEITSZEIT & FAHRT', margin, y)
  y += 6

  autoTable(doc, {
    startY: y, head: [],
    body: [
      ['Arbeitsstunden', `${data.arbeitsstunden} h`],
      ['Fahrtzeit', `${data.fahrtzeit} Min.`],
      ['Fahrtstrecke (einfach)', `${data.fahrtkmEinfach} km`],
      ['Stundenlohn (netto)', `${data.stundenlohn.toFixed(2)} €/h`],
      ['km-Pauschale', `${data.kmPauschale.toFixed(2)} €/km`],
    ],
    theme: 'plain', margin: { left: margin, right: margin },
    styles: { fontSize: 8.5, cellPadding: 1.8, textColor: [26, 26, 26] },
    columnStyles: { 0: { cellWidth: 60, textColor: [80, 80, 80] }, 1: { cellWidth: 40, fontStyle: 'bold', halign: 'right' } },
  })

  y = (doc as any).lastAutoTable.finalY + 8
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.setTextColor(136, 136, 136)
  doc.text('MATERIAL & LIEFERUNGEN', margin, y)
  y += 4

  autoTable(doc, {
    startY: y,
    head: [['Bezeichnung', 'Menge', 'Einheit', 'EP netto', 'GP netto']],
    body: data.positionen.map(p => [p.beschreibung, p.menge.toString(), p.einheit, fmtEur(p.einzelpreis), fmtEur(p.menge * p.einzelpreis)]),
    theme: 'striped', margin: { left: margin, right: margin },
    headStyles: { fillColor: [26, 26, 26], textColor: [153, 153, 153], fontSize: 7, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8.5, textColor: [26, 26, 26] },
    columnStyles: { 0: { cellWidth: 'auto' }, 1: { halign: 'right', cellWidth: 18 }, 2: { cellWidth: 18 }, 3: { halign: 'right', cellWidth: 25 }, 4: { halign: 'right', cellWidth: 28, fontStyle: 'bold' } },
  })

  y = (doc as any).lastAutoTable.finalY + 8
  // Summenblock nicht über den Seitenrand laufen lassen
  if (y > 225) {
    doc.addPage()
    y = 20
  }
  autoTable(doc, {
    startY: y, head: [],
    body: [
      ['Arbeitslohn (netto)', fmtEur(ergebnis.arbeitslohn)],
      ['Fahrtkosten (netto)', fmtEur(ergebnis.fahrtkostenNetto)],
      [`Material inkl. ${data.materialAufschlag}% Aufschlag`, fmtEur(ergebnis.materialMitAuf)],
      ['Nettobetrag', fmtEur(ergebnis.netto)],
      [`MwSt. ${data.mwst}%`, fmtEur(ergebnis.mwstBetrag)],
    ],
    theme: 'plain', margin: { left: W/2, right: margin },
    styles: { fontSize: 9, cellPadding: 1.8 },
    columnStyles: { 0: { textColor: [100, 100, 100] }, 1: { halign: 'right', fontStyle: 'bold', textColor: [26, 26, 26] } },
  })

  y = (doc as any).lastAutoTable.finalY + 2
  doc.setFillColor(26, 26, 26)
  doc.rect(W/2, y, W/2 - margin, 10, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(245, 197, 24)
  doc.text('RECHNUNGSBETRAG', W/2 + 3, y + 6.5)
  doc.setTextColor(255, 255, 255)
  doc.text(fmtEur(ergebnis.brutto), W - margin - 1, y + 6.5, { align: 'right' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(180, 180, 180)
  doc.text('Erstellt mit flow-gen.ai/handwerk/elektro-regiezettel', margin, 290)
  doc.text(todayStr(), W - margin, 290, { align: 'right' })

  return doc.output('arraybuffer')
}
