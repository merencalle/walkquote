import type { CatalogItem, LineItem, Quote, Settings, Zone } from './types';
import { deriveSignageLineItems, signageCatalogDefaults, signageQuestions } from './catalog/signage';
import { deriveSecurityLineItems, securityCatalogDefaults, securityQuestions } from './catalog/security';

export const defaultCatalog: CatalogItem[] = [...signageCatalogDefaults, ...securityCatalogDefaults];

export function questionsFor(trade: 'signage' | 'security', subtype: string) {
  if (trade === 'signage') return signageQuestions;
  return securityQuestions[subtype as keyof typeof securityQuestions] ?? [];
}

/** Re-derives a zone's line items from its current answers. Called whenever an answer changes
 * during the wizard, and again on demand from the review screen (e.g. after a catalog price edit). */
export function computeZoneLineItems(zone: Zone, catalog: CatalogItem[], settings: Settings): LineItem[] {
  if (zone.trade === 'signage') {
    return deriveSignageLineItems(zone, catalog, settings.laborRatePerHour);
  }
  return deriveSecurityLineItems(zone, catalog, settings.laborRatePerHour);
}

export function zoneTotal(zone: Zone): number {
  return zone.lineItems.reduce((sum, li) => sum + li.qty * li.unitPrice, 0);
}

export interface QuoteTotals {
  subtotal: number;
  travelFee: number;
  rushFeeAmount: number;
  taxAmount: number;
  total: number;
}

const RUSH_FEE_PERCENT = 15; // flat rush surcharge, applied to subtotal + travel

export function computeQuoteTotals(quote: Quote, zones: Zone[], settings: Settings): QuoteTotals {
  const subtotal = zones.reduce((sum, z) => sum + zoneTotal(z), 0);
  const travelFee = quote.travelFee || 0;
  const rushBase = subtotal + travelFee;
  const rushFeeAmount = quote.rushJob ? Math.round(rushBase * (RUSH_FEE_PERCENT / 100) * 100) / 100 : 0;
  const taxableBase = subtotal + travelFee + rushFeeAmount;
  const taxAmount = Math.round(taxableBase * (settings.taxRatePercent / 100) * 100) / 100;
  const total = Math.round((taxableBase + taxAmount) * 100) / 100;
  return { subtotal, travelFee, rushFeeAmount, taxAmount, total };
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
