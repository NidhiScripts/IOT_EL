import Papa from 'papaparse';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

function sanitize(events) {
  return events.map(e => ({
    'Event ID': e.id || '',
    'Date':     e.date || '',
    'Time':     e.time || '',
    'Type':     e.type || '',
  }));
}

// ─── CSV ──────────────────────────────────────────────────────────────────────
export function exportToCSV(events, reportName = 'SecureSense_Events') {
  const data = sanitize(events);
  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${reportName.replace(/\s+/g, '_')}_${today()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── PDF ──────────────────────────────────────────────────────────────────────
export function exportToPDF(events, reportName = 'SecureSense Security Report') {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Header
  doc.setFillColor(2, 12, 24);
  doc.rect(0, 0, 297, 297, 'F');

  doc.setTextColor(0, 212, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('SecureSense', 14, 20);

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(reportName, 14, 28);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 34);
  doc.text(`Total Events: ${events.length}`, 14, 40);

  // Table header
  const cols  = ['Event ID', 'Date', 'Time', 'Event Type'];
  const widths = [30, 45, 35, 80];
  let x = 14, y = 52;

  doc.setFillColor(10, 26, 46);
  doc.rect(14, y - 5, 260, 10, 'F');
  doc.setTextColor(0, 212, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  cols.forEach((col, i) => {
    doc.text(col, x, y);
    x += widths[i];
  });

  // Rows
  doc.setFont('helvetica', 'normal');
  events.slice(0, 60).forEach((ev, idx) => {
    y += 8;
    if (y > 185) { doc.addPage(); y = 20; }
    if (idx % 2 === 0) {
      doc.setFillColor(6, 18, 32);
      doc.rect(14, y - 5, 260, 8, 'F');
    }
    doc.setTextColor(180, 196, 210);
    x = 14;
    [ev.id, ev.date, ev.time, ev.type].forEach((val, i) => {
      doc.text(String(val || ''), x, y);
      x += widths[i];
    });
  });

  doc.save(`${reportName.replace(/\s+/g, '_')}_${today()}.pdf`);
}

// ─── Excel ────────────────────────────────────────────────────────────────────
export function exportToExcel(events, reportName = 'SecureSense_Events') {
  const data = sanitize(events);
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Events');

  // Column widths
  ws['!cols'] = [{ wch: 12 }, { wch: 14 }, { wch: 12 }, { wch: 35 }];

  XLSX.writeFile(wb, `${reportName.replace(/\s+/g, '_')}_${today()}.xlsx`);
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function today() {
  return new Date().toISOString().split('T')[0];
}
