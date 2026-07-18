export type Trade = 'signage' | 'security';

export type SignageSubtype = 'display';
export type SecuritySubtype = 'camera' | 'access-control' | 'nvr' | 'alarm-sensor';
export type Subtype = SignageSubtype | SecuritySubtype;

export type LineItemKind = 'hardware' | 'labor' | 'cable';

export interface LineItem {
  id: string;
  description: string;
  kind: LineItemKind;
  qty: number;
  unitPrice: number;
}

export interface Photo {
  id: string;
  zoneId: string;
  blob: Blob;
  createdAt: number;
}

/** Answers captured during the wizard for one zone. Keyed by question id; values are the
 * option id chosen (or a number for numeric questions like cable distance). */
export type ZoneAnswers = Record<string, string | number | boolean>;

export interface Zone {
  id: string;
  quoteId: string;
  trade: Trade;
  subtype: Subtype;
  label: string; // e.g. "Lobby Display #1" - auto-suggested, editable
  answers: ZoneAnswers;
  lineItems: LineItem[];
  note?: string;
  createdAt: number;
}

export interface Quote {
  id: string;
  clientName: string;
  siteAddress: string;
  createdAt: number;
  status: 'draft' | 'final';
  rushJob: boolean;
  travelFee: number; // flat $ amount, 0 if not applicable
}

export interface CatalogItem {
  id: string; // stable key referenced by catalog.ts logic, e.g. 'display-55-indoor'
  trade: Trade;
  label: string;
  unit: 'each' | 'foot' | 'hour';
  unitPrice: number;
}

export interface Settings {
  id: 'settings'; // singleton row
  businessName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  laborRatePerHour: number;
  taxRatePercent: number;
}

export interface QuestionOption {
  id: string;
  label: string;
  icon?: string; // a single emoji/character, kept simple - no icon font dependency
}

export interface Question {
  id: string; // matches the key stored in ZoneAnswers
  prompt: string;
  type: 'choice' | 'number' | 'toggle';
  options?: QuestionOption[]; // for 'choice'
  placeholder?: string; // for 'number'
  unit?: string; // e.g. "feet", shown next to a number input
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'settings',
  businessName: 'Your Business Name',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  laborRatePerHour: 75,
  taxRatePercent: 0,
};
