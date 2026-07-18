import './styles.css';
import { ensureSeeded } from './db';
import { renderQuotesList } from './ui/quotesList';
import { renderNewQuote } from './ui/newQuote';
import { renderQuoteReview } from './ui/review';
import { renderAddZone } from './ui/addZone';
import { renderWizard } from './ui/wizard';
import { renderSettings } from './ui/settings';

const app = document.getElementById('app')!;

type RouteHandler = (container: HTMLElement, params: Record<string, string>) => void | Promise<void>;

const routes: { pattern: RegExp; handler: RouteHandler; keys: string[] }[] = [
  { pattern: /^#\/$/, handler: renderQuotesList, keys: [] },
  { pattern: /^#\/new$/, handler: renderNewQuote, keys: [] },
  { pattern: /^#\/settings$/, handler: renderSettings, keys: [] },
  { pattern: /^#\/quote\/([^/]+)$/, handler: renderQuoteReview, keys: ['quoteId'] },
  { pattern: /^#\/quote\/([^/]+)\/add-zone$/, handler: renderAddZone, keys: ['quoteId'] },
  {
    pattern: /^#\/quote\/([^/]+)\/wizard\/([^/]+)\/([^/]+)$/,
    handler: renderWizard,
    keys: ['quoteId', 'trade', 'subtype'],
  },
  {
    pattern: /^#\/quote\/([^/]+)\/wizard\/([^/]+)\/([^/]+)\/([^/]+)$/,
    handler: renderWizard,
    keys: ['quoteId', 'trade', 'subtype', 'zoneId'],
  },
];

async function route() {
  const hash = location.hash || '#/';
  for (const r of routes) {
    const match = hash.match(r.pattern);
    if (match) {
      const params: Record<string, string> = {};
      r.keys.forEach((k, i) => (params[k] = decodeURIComponent(match[i + 1])));
      app.innerHTML = '';
      await r.handler(app, params);
      window.scrollTo(0, 0);
      return;
    }
  }
  app.innerHTML = '<p class="empty-state">Not found.</p>';
}

window.addEventListener('hashchange', route);

ensureSeeded().then(route);
