import { getQuote, listZonesForQuote, saveQuote, saveZone, deleteZone, getSettings, newId } from '../db';
import { computeQuoteTotals, formatCurrency, zoneTotal } from '../pricing';
import type { LineItem, Zone } from '../types';
import { generateQuotePdf, quoteFileName } from '../pdf';
import { pageHeader, escapeHtml } from './layout';

const SUBTYPE_LABEL: Record<string, string> = {
  display: 'Display',
  camera: 'Camera',
  'access-control': 'Access Control',
  nvr: 'NVR / Recorder',
  'alarm-sensor': 'Alarm Sensor',
};

export async function renderQuoteReview(container: HTMLElement, params: Record<string, string>) {
  const { quoteId } = params;
  const quote = await getQuote(quoteId);
  if (!quote) {
    container.innerHTML = `${pageHeader('Not found', '#/')}<p class="empty-state">This quote no longer exists.</p>`;
    return;
  }
  const [zones, settings] = await Promise.all([listZonesForQuote(quoteId), getSettings()]);
  const totals = computeQuoteTotals(quote, zones, settings);

  container.innerHTML = `
    ${pageHeader(quote.clientName || 'Quote', '#/')}
    <div class="content">
      <div class="field-inline">
        <input type="text" id="client-name" value="${escapeHtml(quote.clientName)}" placeholder="Client name" />
      </div>
      <div class="field-inline">
        <input type="text" id="site-address" value="${escapeHtml(quote.siteAddress)}" placeholder="Site address" />
      </div>

      <div id="zones-host"></div>

      <a href="#/quote/${quoteId}/add-zone" class="btn btn-secondary btn-block">+ Add Zone</a>

      <div class="totals-card">
        <label class="check-row">
          <input type="checkbox" id="rush-job" ${quote.rushJob ? 'checked' : ''} />
          <span>Rush job (+15% surcharge)</span>
        </label>
        <label class="field">
          <span>Travel fee ($)</span>
          <input type="number" id="travel-fee" min="0" value="${quote.travelFee || ''}" placeholder="0" />
        </label>

        <div class="totals-rows" id="totals-rows"></div>
      </div>

      <button type="button" class="btn btn-primary btn-block" id="generate-pdf-btn">Generate Quote PDF</button>
    </div>
  `;

  const zonesHost = container.querySelector('#zones-host')!;
  if (zones.length === 0) {
    zonesHost.innerHTML = `<p class="empty-state">No zones yet. Tap "Add Zone" for each display, camera, or device you're quoting.</p>`;
  } else {
    for (const zone of zones) {
      zonesHost.appendChild(renderZoneCard(zone, quoteId, () => refreshTotals()));
    }
  }

  function refreshTotals() {
    (async () => {
      const freshZones = await listZonesForQuote(quoteId);
      const freshTotals = computeQuoteTotals(quote!, freshZones, settings);
      renderTotalsRows(freshTotals);
    })();
  }

  function renderTotalsRows(t: ReturnType<typeof computeQuoteTotals>) {
    const rowsEl = container.querySelector('#totals-rows')!;
    const rows: [string, number][] = [['Subtotal', t.subtotal]];
    if (t.travelFee > 0) rows.push(['Travel fee', t.travelFee]);
    if (t.rushFeeAmount > 0) rows.push(['Rush surcharge', t.rushFeeAmount]);
    if (t.taxAmount > 0) rows.push(['Tax', t.taxAmount]);
    rowsEl.innerHTML =
      rows.map(([label, amt]) => `<div class="totals-row"><span>${label}</span><span>${formatCurrency(amt)}</span></div>`).join('') +
      `<div class="totals-row totals-row-final"><span>Total</span><span>${formatCurrency(t.total)}</span></div>`;
  }
  renderTotalsRows(totals);

  container.querySelector('#client-name')!.addEventListener('change', async (e) => {
    quote.clientName = (e.target as HTMLInputElement).value.trim();
    await saveQuote(quote);
  });
  container.querySelector('#site-address')!.addEventListener('change', async (e) => {
    quote.siteAddress = (e.target as HTMLInputElement).value.trim();
    await saveQuote(quote);
  });
  container.querySelector('#rush-job')!.addEventListener('change', async (e) => {
    quote.rushJob = (e.target as HTMLInputElement).checked;
    await saveQuote(quote);
    refreshTotals();
  });
  container.querySelector('#travel-fee')!.addEventListener('input', async (e) => {
    quote.travelFee = Number((e.target as HTMLInputElement).value || 0);
    await saveQuote(quote);
    refreshTotals();
  });

  container.querySelector('#generate-pdf-btn')!.addEventListener('click', async () => {
    const freshZones = await listZonesForQuote(quoteId);
    const doc = generateQuotePdf(quote, freshZones, settings);
    const blob = doc.output('blob');
    const file = new File([blob], quoteFileName(quote), { type: 'application/pdf' });

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: quoteFileName(quote) });
        return;
      } catch {
        // fall through to download if the user cancels or share fails
      }
    }
    doc.save(quoteFileName(quote));
  });
}

function renderZoneCard(zone: Zone, quoteId: string, onZoneChanged: () => void): HTMLElement {
  const card = document.createElement('div');
  card.className = 'card zone-card';

  function rebuildCard() {
    card.innerHTML = `
      <div class="zone-card-header">
        <div>
          <div class="zone-card-title">${escapeHtml(zone.label)}</div>
          <div class="zone-card-sub">${SUBTYPE_LABEL[zone.subtype] ?? zone.subtype}</div>
        </div>
        <div class="zone-card-actions">
          <a href="#/quote/${quoteId}/wizard/${zone.trade}/${zone.subtype}/${zone.id}" class="icon-btn" aria-label="Edit answers">&#9998;</a>
          <button type="button" class="icon-btn" id="delete-zone" aria-label="Delete zone">&#128465;</button>
        </div>
      </div>
      <table class="line-item-table">
        <tbody>
          ${zone.lineItems.map((li) => lineItemRow(li)).join('')}
        </tbody>
      </table>
      <div class="zone-card-footer">
        <button type="button" class="btn-link" id="add-line-item">+ Add line item</button>
        <span class="zone-total">${formatCurrency(zoneTotal(zone))}</span>
      </div>
    `;

    card.querySelector('#delete-zone')!.addEventListener('click', async () => {
      if (confirm(`Delete "${zone.label}"?`)) {
        await deleteZone(zone.id);
        card.remove();
        onZoneChanged();
      }
    });

    card.querySelectorAll<HTMLElement>('.line-item-row').forEach((row) => {
      const liId = row.dataset.id!;
      const qtyInput = row.querySelector('.li-qty') as HTMLInputElement;
      const priceInput = row.querySelector('.li-price') as HTMLInputElement;
      const removeBtn = row.querySelector('.li-remove') as HTMLButtonElement;

      const persist = async () => {
        const li = zone.lineItems.find((x) => x.id === liId);
        if (!li) return;
        li.qty = Number(qtyInput.value || 0);
        li.unitPrice = Number(priceInput.value || 0);
        await saveZone(zone);
        rebuildCard();
        onZoneChanged();
      };
      qtyInput.addEventListener('change', persist);
      priceInput.addEventListener('change', persist);
      removeBtn.addEventListener('click', async () => {
        zone.lineItems = zone.lineItems.filter((x) => x.id !== liId);
        await saveZone(zone);
        rebuildCard();
        onZoneChanged();
      });
    });

    card.querySelector('#add-line-item')!.addEventListener('click', async () => {
      const description = prompt('Line item description:');
      if (!description) return;
      const qty = Number(prompt('Quantity:', '1') || '1');
      const unitPrice = Number(prompt('Unit price ($):', '0') || '0');
      const item: LineItem = { id: newId('li'), description, kind: 'hardware', qty, unitPrice };
      zone.lineItems.push(item);
      await saveZone(zone);
      rebuildCard();
      onZoneChanged();
    });
  }

  rebuildCard();
  return card;
}

function lineItemRow(li: LineItem): string {
  return `
    <tr class="line-item-row" data-id="${li.id}">
      <td class="li-desc">${escapeHtml(li.description)}</td>
      <td><input type="number" class="li-qty" min="0" step="0.01" value="${li.qty}" /></td>
      <td><input type="number" class="li-price" min="0" step="0.01" value="${li.unitPrice}" /></td>
      <td class="li-total">${formatCurrency(li.qty * li.unitPrice)}</td>
      <td><button type="button" class="li-remove" aria-label="Remove line">&times;</button></td>
    </tr>
  `;
}
