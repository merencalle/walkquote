import { getSettings, saveSettings, listCatalog, saveCatalogItem } from '../db';
import type { CatalogItem, Settings } from '../types';
import { pageHeader, escapeHtml } from './layout';

export async function renderSettings(container: HTMLElement) {
  const [settings, catalog] = await Promise.all([getSettings(), listCatalog()]);

  container.innerHTML = `
    ${pageHeader('Settings', '#/')}
    <div class="content">
      <h2 class="section-title">Business info</h2>
      <p class="hint">Shown on your quote PDFs.</p>
      <form id="settings-form" class="form">
        <label class="field"><span>Business name</span><input name="businessName" value="${escapeHtml(settings.businessName)}" /></label>
        <label class="field"><span>Contact name</span><input name="contactName" value="${escapeHtml(settings.contactName)}" /></label>
        <label class="field"><span>Phone</span><input name="contactPhone" value="${escapeHtml(settings.contactPhone)}" /></label>
        <label class="field"><span>Email</span><input name="contactEmail" value="${escapeHtml(settings.contactEmail)}" /></label>
        <label class="field"><span>Labor rate ($/hour)</span><input name="laborRatePerHour" type="number" min="0" value="${settings.laborRatePerHour}" /></label>
        <label class="field"><span>Tax rate (%)</span><input name="taxRatePercent" type="number" min="0" step="0.01" value="${settings.taxRatePercent}" /></label>
        <button type="submit" class="btn btn-primary btn-block">Save</button>
      </form>

      <h2 class="section-title">Pricing catalog</h2>
      <p class="hint">Tap a price to adjust it for your market. Applies to future zones and re-answered ones.</p>
      <div id="catalog-signage" class="catalog-group">
        <h3>Digital Signage</h3>
        <div class="catalog-list"></div>
      </div>
      <div id="catalog-security" class="catalog-group">
        <h3>Security</h3>
        <div class="catalog-list"></div>
      </div>
    </div>
  `;

  const form = container.querySelector('#settings-form') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const updated: Settings = {
      ...settings,
      businessName: String(data.get('businessName') || ''),
      contactName: String(data.get('contactName') || ''),
      contactPhone: String(data.get('contactPhone') || ''),
      contactEmail: String(data.get('contactEmail') || ''),
      laborRatePerHour: Number(data.get('laborRatePerHour') || 0),
      taxRatePercent: Number(data.get('taxRatePercent') || 0),
    };
    await saveSettings(updated);
    const btn = form.querySelector('button[type=submit]') as HTMLButtonElement;
    const original = btn.textContent;
    btn.textContent = 'Saved ✓';
    setTimeout(() => (btn.textContent = original), 1200);
  });

  renderCatalogGroup(container.querySelector('#catalog-signage .catalog-list')!, catalog.filter((c) => c.trade === 'signage'));
  renderCatalogGroup(container.querySelector('#catalog-security .catalog-list')!, catalog.filter((c) => c.trade === 'security'));
}

function renderCatalogGroup(host: Element, items: CatalogItem[]) {
  for (const item of items) {
    const row = document.createElement('div');
    row.className = 'catalog-row';
    row.innerHTML = `
      <span class="catalog-label">${escapeHtml(item.label)} <span class="catalog-unit">/ ${item.unit}</span></span>
      <input type="number" class="catalog-price" min="0" step="0.01" value="${item.unitPrice}" aria-label="${escapeHtml(item.label)} price" />
    `;
    const input = row.querySelector('.catalog-price') as HTMLInputElement;
    input.addEventListener('change', async () => {
      item.unitPrice = Number(input.value || 0);
      await saveCatalogItem(item);
    });
    host.appendChild(row);
  }
  if (items.length === 0) {
    host.innerHTML = `<p class="empty-state small">No items.</p>`;
  }
}
