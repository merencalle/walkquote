import { listQuotes, listZonesForQuote, deleteQuote, getSettings } from '../db';
import { computeQuoteTotals, formatCurrency } from '../pricing';
import { escapeHtml } from './layout';

export async function renderQuotesList(container: HTMLElement) {
  const [quotes, settings] = await Promise.all([listQuotes(), getSettings()]);

  container.innerHTML = `
    <header class="page-header">
      <span class="back-spacer"></span>
      <h1>WalkQuote</h1>
      <a href="#/settings" class="icon-btn" aria-label="Settings">&#9881;</a>
    </header>
    <div class="content">
      ${
        quotes.length === 0
          ? `<p class="empty-state">No quotes yet. Start one when you get to the job site.</p>`
          : `<div id="quote-list" class="card-list"></div>`
      }
    </div>
    <a href="#/new" class="fab" aria-label="New quote">+</a>
  `;

  const list = container.querySelector('#quote-list');
  if (list) {
    for (const q of quotes) {
      const zones = await listZonesForQuote(q.id);
      const totals = computeQuoteTotals(q, zones, settings);
      const row = document.createElement('div');
      row.className = 'quote-row';
      row.innerHTML = `
        <a href="#/quote/${q.id}" class="card quote-card">
          <div class="quote-card-main">
            <div class="quote-card-name">${escapeHtml(q.clientName || 'Untitled quote')}</div>
            <div class="quote-card-sub">${escapeHtml(q.siteAddress || '')}</div>
            <div class="quote-card-meta">${zones.length} zone${zones.length === 1 ? '' : 's'} &middot; ${new Date(q.createdAt).toLocaleDateString()}</div>
          </div>
          <div class="quote-card-price">${formatCurrency(totals.total)}</div>
        </a>
        <button type="button" class="icon-btn quote-delete-btn" aria-label="Delete quote">&#128465;</button>
      `;
      row.querySelector('.quote-delete-btn')!.addEventListener('click', async () => {
        if (confirm(`Delete the quote for ${q.clientName || 'this client'}? This can't be undone.`)) {
          await deleteQuote(q.id);
          await renderQuotesList(container);
        }
      });
      list.appendChild(row);
    }
  }
}
