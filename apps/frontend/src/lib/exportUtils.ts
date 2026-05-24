/**
 * Client-side export helpers for timetables / reports.
 * Works fully in the browser (no backend) using jsPDF + xlsx.
 *
 * Accepts loosely-shaped schedule entries — fields are read defensively so
 * the same helper works for the AI scheduler grid, the timetable viewer and
 * the report center.
 */
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

type AnyEntry = Record<string, any>

interface NormalizedRow {
  course: string
  name: string
  hall: string
  day: string
  start: string
  end: string
  type: string
  group: string | number
}

function normalize(e: AnyEntry): NormalizedRow {
  return {
    course: e.course_code ?? e.course ?? e.code ?? '',
    name: e.course_name ?? e.name ?? '',
    hall: e.hall_name ?? e.hall_code ?? e.hall ?? '',
    day: e.day ?? e.day_of_week ?? '',
    start: e.start_time ?? e.start ?? '',
    end: e.end_time ?? e.end ?? '',
    type: e.entry_type ?? e.type ?? 'lecture',
    group: e.group_number ?? e.group ?? '',
  }
}

function safeName(title: string, ext: string): string {
  const clean = (title || 'export').replace(/[^a-z0-9_-]+/gi, '_')
  return `${clean}_${new Date().toISOString().slice(0, 10)}.${ext}`
}

/** Generate and download a landscape PDF timetable. */
export function exportTimetableToPDF(entries: AnyEntry[], title = 'Timetable'): void {
  try {
    const rows = (entries || []).map(normalize)
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })

    doc.setFontSize(20)
    doc.setTextColor('#1F4E78')
    doc.text('HITU UNIVERSITY', doc.internal.pageSize.getWidth() / 2, 40, { align: 'center' })

    doc.setFontSize(13)
    doc.setTextColor('#4472C4')
    doc.text(title, doc.internal.pageSize.getWidth() / 2, 60, { align: 'center' })

    doc.setFontSize(9)
    doc.setTextColor('#666666')
    doc.text(
      `Generated on: ${new Date().toLocaleDateString()}`,
      doc.internal.pageSize.getWidth() / 2,
      76,
      { align: 'center' },
    )

    autoTable(doc, {
      startY: 92,
      head: [['Course', 'Name', 'Hall', 'Day', 'Start', 'End', 'Type']],
      body: rows.map((r) => [r.course, r.name, r.hall, r.day, r.start, r.end, r.type]),
      styles: { fontSize: 9, cellPadding: 5 },
      headStyles: { fillColor: [31, 78, 120], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240, 244, 250] },
    })

    doc.save(safeName(title, 'pdf'))
  } catch (err) {
    console.error('PDF export failed:', err)
    alert('Could not generate the PDF in this browser.')
  }
}

/** Generate and download an Excel (.xlsx) timetable. */
export function exportTimetableToExcel(entries: AnyEntry[], title = 'Timetable'): void {
  try {
    const rows = (entries || []).map(normalize).map((r) => ({
      Course: r.course,
      'Course Name': r.name,
      Hall: r.hall,
      Day: r.day,
      'Start Time': r.start,
      'End Time': r.end,
      Type: r.type,
      Group: r.group,
    }))

    const ws = XLSX.utils.json_to_sheet(rows)
    ws['!cols'] = [
      { wch: 12 }, { wch: 28 }, { wch: 16 }, { wch: 12 },
      { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 8 },
    ]
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Schedule')
    XLSX.writeFile(wb, safeName(title, 'xlsx'))
  } catch (err) {
    console.error('Excel export failed:', err)
    alert('Could not generate the Excel file in this browser.')
  }
}
