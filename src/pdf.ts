import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Quote, Settings, Zone } from './types';
import { computeQuoteTotals, formatCurrency, zoneTotal } from './pricing';

const ZONE_LABEL: Record<string, string> = {
  display: 'Display',
  camera: 'Camera',
  'access-control': 'Access Control',
  nvr: 'NVR / Recording',
  'alarm-sensor': 'Alarm Sensor',
};

export function generateQuotePdf(quote: Quote, zones: Zone[], settings: Settings): jsPDF {
  const doc = new jsPDF();
  const totals = computeQuoteTotals(quote, zones, settings);

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(settings.businessName || 'Quote', 14, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const contactLines = [settings.contactName, settings.contactPhone, settings.contactEmail].filter(Boolean);
  doc.text(contactLines.join('  ·  '), 14, 27);

  doc.setFontSize(10);
  doc.text(`Quote for: ${quote.clientName || '—'}`, 14, 40);
  doc.text(`Site: ${quote.siteAddress || '—'}`, 14, 46);
  doc.text(`Date: ${new Date(quote.createdAt).toLocaleDateString()}`, 14, 52);

  let y = 62;
  for (const zone of zones) {
    if (zone.lineItems.length === 0) continue;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`${zone.label} (${ZONE_LABEL[zone.subtype] ?? zone.subtype})`, 14, y);
    y += 2;

    autoTable(doc, {
      startY: y,
      head: [['Item', 'Qty', 'Unit Price', 'Line Total']],
      body: zone.lineItems.map((li) => [
        li.description,
        String(li.qty),
        formatCurrency(li.unitPrice),
        formatCurrency(li.qty * li.unitPrice),
      ]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [12, 29, 62] },
      margin: { left: 14, right: 14 },
      didDrawPage: (data) => {
        y = data.cursor?.y ?? y;
      },
    });

    // @ts-expect-error - jspdf-autotable attaches this at runtime
    y = doc.lastAutoTable.finalY + 4;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.text(`Zone subtotal: ${formatCurrency(zoneTotal(zone))}`, 196, y, { align: 'right' });
    y += 10;

    if (y > 260) {
      doc.addPage();
      y = 20;
    }
  }

  if (y > 240) {
    doc.addPage();
    y = 20;
  }

  doc.setDrawColor(200);
  doc.line(14, y, 196, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const summaryRows: [string, number][] = [['Subtotal', totals.subtotal]];
  if (totals.travelFee > 0) summaryRows.push(['Travel fee', totals.travelFee]);
  if (totals.rushFeeAmount > 0) summaryRows.push(['Rush job surcharge', totals.rushFeeAmount]);
  if (totals.taxAmount > 0) summaryRows.push(['Tax', totals.taxAmount]);

  for (const [label, amount] of summaryRows) {
    doc.text(label, 150, y, { align: 'right' });
    doc.text(formatCurrency(amount), 196, y, { align: 'right' });
    y += 6;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Total', 150, y + 2, { align: 'right' });
  doc.text(formatCurrency(totals.total), 196, y + 2, { align: 'right' });

  return doc;
}

export function quoteFileName(quote: Quote): string {
  const safeName = (quote.clientName || 'quote').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const date = new Date(quote.createdAt).toISOString().slice(0, 10);
  return `quote-${safeName}-${date}.pdf`;
}
