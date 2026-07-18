import { newId, saveQuote } from '../db';
import type { Quote } from '../types';
import { pageHeader } from './layout';

export async function renderNewQuote(container: HTMLElement) {
  container.innerHTML = `
    ${pageHeader('New Quote', '#/')}
    <div class="content">
      <form id="new-quote-form" class="form">
        <label class="field">
          <span>Client / business name</span>
          <input type="text" name="clientName" required autocomplete="off" autofocus />
        </label>
        <label class="field">
          <span>Site address</span>
          <input type="text" name="siteAddress" autocomplete="off" />
        </label>
        <button type="submit" class="btn btn-primary btn-block">Start Walkthrough</button>
      </form>
    </div>
  `;

  const form = container.querySelector('#new-quote-form') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const quote: Quote = {
      id: newId('quote'),
      clientName: String(data.get('clientName') || '').trim(),
      siteAddress: String(data.get('siteAddress') || '').trim(),
      createdAt: Date.now(),
      status: 'draft',
      rushJob: false,
      travelFee: 0,
    };
    await saveQuote(quote);
    location.hash = `#/quote/${quote.id}/add-zone`;
  });
}
