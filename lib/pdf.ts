import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import { calcErgebnis, fmtEur, fmtZahl, materialZeilen, todayStr, type RegieDaten } from './regiezettel'

const W = 210, H = 297, margin = 18
/** Tiefster Punkt für Inhalt, darunter steht die Fußzeile. */
const UNTEN = 280
/** Platz für Summen, Gesamtbetrag und Unterschriften. Der Block bleibt zusammen. */
const ABSCHLUSS_HOEHE = 80

/** Erzeugt das PDF. Läuft nur auf dem Server, nachdem die Zahlung geprüft wurde. */
export function erstellePdf(roh: RegieDaten): ArrayBuffer {
  const data = druckbareDaten(roh)
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const hintergrund = () => {
    doc.setFillColor(245, 240, 232)
    doc.rect(0, 0, W, H, 'F')
  }
  hintergrund()
  doc.internal.events.subscribe('addPage', hintergrund)

  doc.setFillColor(26, 26, 26)
  doc.rect(0, 0, W, 28, 'F')
  doc.setFillColor(245, 197, 24)
  doc.rect(0, 28, W, 2, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setTextColor(245, 197, 24)
  const firma = data.firmaName || 'Ihre Firma'
  passendeSchrift(doc, firma, 14, 118)
  doc.text(firma, margin, 12)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(215, 215, 215)
  doc.text([data.firmaStrasse, data.firmaPlzOrt, data.firmaTel].filter(Boolean).join('  ·  '), margin, 20, { maxWidth: 118 })
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(255, 255, 255)
  doc.text('REGIEZETTEL', W - margin, 12, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Nr. ${data.auftragNr}`, W - margin, 18.5, { align: 'right' })
  doc.text(`Datum: ${data.datum ? data.datum.split('-').reverse().join('.') : todayStr()}`, W - margin, 24, { align: 'right' })

  const ergebnis = calcErgebnis(data)

  let y = 40
  abschnittstitel(doc, 'AUFTRAGGEBER', margin, y)
  abschnittstitel(doc, 'AUSFÜHRENDES UNTERNEHMEN', W / 2 + 4, y)
  y += 5
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(26, 26, 26)
  passendeSchrift(doc, data.kundeName, 9.5, 84)
  doc.text(data.kundeName || '—', margin, y)
  passendeSchrift(doc, data.firmaName, 9.5, 78)
  doc.text(data.firmaName || '—', W / 2 + 4, y)
  doc.setFontSize(8.5)
  doc.setTextColor(80, 80, 80)
  if (data.kundeStrasse) doc.text(data.kundeStrasse, margin, y + 5)
  if (data.kundePlzOrt)  doc.text(data.kundePlzOrt, margin, y + 10)

  y += 16
  doc.setDrawColor(216, 208, 196)
  doc.setLineWidth(0.4)
  doc.line(margin, y, W - margin, y)

  y = arbeitsbeschreibung(doc, data.taetigkeit, y + 8)

  if (y > 235) y = neueSeite(doc)
  abschnittstitel(doc, 'ARBEITSZEIT & FAHRT', margin, y)
  autoTable(doc, {
    startY: y + 2, head: [],
    body: [
      ['Arbeitsstunden', `${fmtZahl(data.arbeitsstunden)} h`],
      ['Fahrtzeit', `${fmtZahl(data.fahrtzeit)} Min.`],
      ['Fahrtstrecke (einfach)', `${fmtZahl(data.fahrtkmEinfach)} km`],
      ['Stundenlohn (netto)', `${fmtEur(data.stundenlohn)}/h`],
      ['km-Pauschale', `${fmtEur(data.kmPauschale)}/km`],
    ],
    theme: 'plain', margin: { left: margin }, tableWidth: 100,
    styles: { fontSize: 8.5, cellPadding: { vertical: 1.2, horizontal: 0 }, textColor: [26, 26, 26] },
    columnStyles: { 0: { cellWidth: 60, textColor: [80, 80, 80] }, 1: { cellWidth: 40, fontStyle: 'bold', halign: 'right' } },
  })
  y = (doc as any).lastAutoTable.finalY + 8

  const material = materialZeilen(data)
  if (material.length) {
    if (y > 250) y = neueSeite(doc)
    abschnittstitel(doc, 'MATERIAL & LIEFERUNGEN', margin, y)
    autoTable(doc, {
      startY: y + 3,
      head: [['Bezeichnung', 'Menge', 'Einheit', 'EP netto', 'GP netto']],
      body: material.map(p => [p.beschreibung, fmtZahl(p.menge), p.einheit, fmtEur(p.einzelpreis), fmtEur(p.gesamtpreis)]),
      theme: 'striped', margin: { left: margin, right: margin, top: 20, bottom: H - UNTEN },
      headStyles: { fillColor: [26, 26, 26], textColor: [255, 255, 255], fontSize: 7.5, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8.5, textColor: [26, 26, 26] },
      columnStyles: { 0: { cellWidth: 'auto' }, 1: { halign: 'right', cellWidth: 18 }, 2: { cellWidth: 18 }, 3: { halign: 'right', cellWidth: 25 }, 4: { halign: 'right', cellWidth: 28, fontStyle: 'bold' } },
      // Zahlenspalten: Überschrift steht über den Zahlen
      didParseCell: z => { if (z.section === 'head' && [1, 3, 4].includes(z.column.index)) z.cell.styles.halign = 'right' },
    })
    y = (doc as any).lastAutoTable.finalY + 6
  }

  if (y + ABSCHLUSS_HOEHE > UNTEN) y = neueSeite(doc)
  const aufschlagZeigen = !data.aufschlagAusblenden && data.materialAufschlag !== 0
  autoTable(doc, {
    startY: y, head: [],
    body: [
      ['Arbeitslohn inkl. Fahrtzeit', fmtEur(ergebnis.arbeitslohn)],
      ['Fahrtkosten (Hin- und Rückweg)', fmtEur(ergebnis.fahrtkostenNetto)],
      ...(material.length ? [[aufschlagZeigen ? `Material inkl. ${fmtZahl(data.materialAufschlag)} % Aufschlag` : 'Material', fmtEur(ergebnis.materialMitAuf)]] : []),
      ['Nettobetrag', fmtEur(ergebnis.netto)],
      [`MwSt. ${fmtZahl(data.mwst)} %`, fmtEur(ergebnis.mwstBetrag)],
    ],
    theme: 'plain', margin: { left: W / 2, right: margin },
    styles: { fontSize: 9, cellPadding: { vertical: 1.3, horizontal: 3 } },
    columnStyles: { 0: { textColor: [80, 80, 80] }, 1: { halign: 'right', fontStyle: 'bold', textColor: [26, 26, 26] } },
  })

  y = (doc as any).lastAutoTable.finalY + 2
  doc.setFillColor(26, 26, 26)
  doc.rect(W / 2, y, W / 2 - margin, 11, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(245, 197, 24)
  doc.text('GESAMTBETRAG', W / 2 + 3, y + 7)
  doc.setTextColor(255, 255, 255)
  doc.text(fmtEur(ergebnis.brutto), W - margin - 3, y + 7, { align: 'right' })

  unterschriften(doc, y + 32)
  fusszeilen(doc)

  return doc.output('arraybuffer')
}

function abschnittstitel(doc: jsPDF, text: string, x: number, y: number) {
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  doc.setTextColor(100, 100, 100)
  doc.text(text, x, y)
}

/** Verkleinert lange Namen, damit sie nicht in den Nachbarbereich laufen. */
function passendeSchrift(doc: jsPDF, text: string, groesse: number, maxBreite: number) {
  doc.setFontSize(groesse)
  const breite = doc.getTextWidth(text)
  if (breite > maxBreite) doc.setFontSize(Math.max(5, groesse * maxBreite / breite))
}

function neueSeite(doc: jsPDF) {
  doc.addPage()
  return 20
}

/** Abschnitt „Ausgeführte Arbeiten“. Ohne Text entfällt er. Gibt die nächste freie Höhe zurück. */
function arbeitsbeschreibung(doc: jsPDF, text: string, y: number) {
  const inhalt = text.trim()
  if (!inhalt) return y
  abschnittstitel(doc, 'AUSGEFÜHRTE ARBEITEN', margin, y)
  y += 5
  const schrift = () => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(26, 26, 26)
  }
  schrift()
  for (const zeile of doc.splitTextToSize(inhalt, W - 2 * margin) as string[]) {
    if (y > UNTEN) {
      y = neueSeite(doc)
      schrift()
    }
    doc.text(zeile, margin, y)
    y += 4.5
  }
  return y + 5
}

/** Zwei Unterschriftsfelder nebeneinander, y ist die Höhe der Linien. */
function unterschriften(doc: jsPDF, y: number) {
  const breite = 80
  doc.setDrawColor(90, 90, 90)
  doc.setLineWidth(0.3)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(80, 80, 80)
  const felder: [number, string][] = [
    [margin, 'Datum, Unterschrift Monteur'],
    [W - margin - breite, 'Datum, Name und Unterschrift Auftraggeber'],
  ]
  for (const [x, name] of felder) {
    doc.line(x, y, x + breite, y)
    doc.text(name, x, y + 4)
  }
}

function fusszeilen(doc: jsPDF) {
  const seiten = doc.getNumberOfPages()
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(130, 130, 130)
  for (let i = 1; i <= seiten; i++) {
    doc.setPage(i)
    doc.text('Erstellt mit flow-gen.ai/handwerk/elektro-regiezettel', margin, 290)
    doc.text(seiten > 1 ? `Seite ${i} von ${seiten}  ·  ${todayStr()}` : todayStr(), W - margin, 290, { align: 'right' })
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

function druckbareDaten(d: RegieDaten): RegieDaten {
  const texte = Object.fromEntries(Object.entries(d).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, druckbar(v)]))
  return {
    ...d, ...texte,
    positionen: d.positionen.map(p => ({ ...p, beschreibung: druckbar(p.beschreibung), einheit: druckbar(p.einheit) })),
  }
}
