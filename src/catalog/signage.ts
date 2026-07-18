import type { CatalogItem, LineItem, Question, Zone } from '../types';

export const signageQuestions: Question[] = [
  {
    id: 'size',
    prompt: 'What size display?',
    type: 'choice',
    options: [
      { id: '32', label: '32"' },
      { id: '43', label: '43"' },
      { id: '55', label: '55"' },
      { id: '65', label: '65"+' },
    ],
  },
  {
    id: 'location',
    prompt: 'Indoor or outdoor?',
    type: 'choice',
    options: [
      { id: 'indoor', label: 'Indoor', icon: '🏠' },
      { id: 'outdoor', label: 'Outdoor', icon: '🌤️' },
    ],
  },
  {
    id: 'mount',
    prompt: 'Mount type?',
    type: 'choice',
    options: [
      { id: 'wall', label: 'Wall mount' },
      { id: 'ceiling', label: 'Ceiling mount' },
      { id: 'kiosk', label: 'Kiosk / stand' },
      { id: 'recessed', label: 'Recessed / built-in' },
    ],
  },
  {
    id: 'access',
    prompt: 'How hard is this spot to reach?',
    type: 'choice',
    options: [
      { id: 'easy', label: 'Easy reach', icon: '🙂' },
      { id: 'ladder', label: 'Ladder needed', icon: '🪜' },
      { id: 'lift', label: 'Lift / scaffolding needed', icon: '🏗️' },
    ],
  },
  {
    id: 'power',
    prompt: 'Is there an existing power outlet at this spot?',
    type: 'toggle',
  },
  {
    id: 'network',
    prompt: 'Network at this spot?',
    type: 'choice',
    options: [
      { id: 'existing', label: 'Existing Ethernet drop' },
      { id: 'wifi', label: 'WiFi only' },
      { id: 'new-run', label: 'Needs a new cable run' },
    ],
  },
  {
    id: 'cableDistance',
    prompt: 'About how far is the cable run?',
    type: 'number',
    unit: 'feet',
    placeholder: 'e.g. 50',
  },
  {
    id: 'player',
    prompt: 'Player hardware?',
    type: 'choice',
    options: [
      { id: 'builtin', label: "Smart TV's built-in player" },
      { id: 'external', label: 'External player device' },
    ],
  },
  {
    id: 'zones',
    prompt: 'Single zone or multi-zone layout?',
    type: 'choice',
    options: [
      { id: 'single', label: 'Single zone' },
      { id: 'multi', label: 'Multi-zone (split screen)' },
    ],
  },
];

export const signageCatalogDefaults: CatalogItem[] = [
  { id: 'display-32', trade: 'signage', label: '32" Commercial Display', unit: 'each', unitPrice: 320 },
  { id: 'display-43', trade: 'signage', label: '43" Commercial Display', unit: 'each', unitPrice: 420 },
  { id: 'display-55', trade: 'signage', label: '55" Commercial Display', unit: 'each', unitPrice: 620 },
  { id: 'display-65', trade: 'signage', label: '65"+ Commercial Display', unit: 'each', unitPrice: 950 },
  { id: 'display-32-outdoor', trade: 'signage', label: '32" Outdoor-Rated Display', unit: 'each', unitPrice: 950 },
  { id: 'display-43-outdoor', trade: 'signage', label: '43" Outdoor-Rated Display', unit: 'each', unitPrice: 1250 },
  { id: 'display-55-outdoor', trade: 'signage', label: '55" Outdoor-Rated Display', unit: 'each', unitPrice: 1850 },
  { id: 'display-65-outdoor', trade: 'signage', label: '65"+ Outdoor-Rated Display', unit: 'each', unitPrice: 2600 },
  { id: 'mount-wall', trade: 'signage', label: 'Wall Mount Bracket', unit: 'each', unitPrice: 60 },
  { id: 'mount-ceiling', trade: 'signage', label: 'Ceiling Mount Bracket', unit: 'each', unitPrice: 110 },
  { id: 'mount-kiosk', trade: 'signage', label: 'Kiosk / Floor Stand', unit: 'each', unitPrice: 280 },
  { id: 'mount-recessed', trade: 'signage', label: 'Recessed Mount Enclosure', unit: 'each', unitPrice: 180 },
  { id: 'player-external', trade: 'signage', label: 'External Player Device', unit: 'each', unitPrice: 130 },
  { id: 'cable-cat6', trade: 'signage', label: 'Cat6 Cable Run', unit: 'foot', unitPrice: 2.5 },
];

const LABOR = {
  mountBaseHours: 1.5,
  cableRunHoursPerFoot: 0.03,
  electricalRunHours: 2,
  multiZoneConfigHours: 1,
};

const ACCESS_MULTIPLIER: Record<string, number> = {
  easy: 1.0,
  ladder: 1.3,
  lift: 1.8,
};

function find(catalog: CatalogItem[], id: string): CatalogItem | undefined {
  return catalog.find((c) => c.id === id);
}

let counter = 0;
function newId() {
  counter += 1;
  return `li-${Date.now()}-${counter}`;
}

export function deriveSignageLineItems(zone: Zone, catalog: CatalogItem[], laborRatePerHour: number): LineItem[] {
  const items: LineItem[] = [];
  const a = zone.answers;
  const size = String(a.size ?? '43');
  const location = String(a.location ?? 'indoor');
  const mount = String(a.mount ?? 'wall');
  const access = String(a.access ?? 'easy');

  const displayId = location === 'outdoor' ? `display-${size}-outdoor` : `display-${size}`;
  const display = find(catalog, displayId);
  if (display) {
    items.push({ id: newId(), description: display.label, kind: 'hardware', qty: 1, unitPrice: display.unitPrice });
  }

  const mountItem = find(catalog, `mount-${mount}`);
  if (mountItem) {
    items.push({ id: newId(), description: mountItem.label, kind: 'hardware', qty: 1, unitPrice: mountItem.unitPrice });
  }

  if (a.player === 'external') {
    const player = find(catalog, 'player-external');
    if (player) {
      items.push({ id: newId(), description: player.label, kind: 'hardware', qty: 1, unitPrice: player.unitPrice });
    }
  }

  // Installation labor, scaled by access difficulty.
  const multiplier = ACCESS_MULTIPLIER[access] ?? 1.0;
  const mountHours = LABOR.mountBaseHours * multiplier;
  items.push({
    id: newId(),
    description: `Mount & install display (${access} access)`,
    kind: 'labor',
    qty: Math.round(mountHours * 100) / 100,
    unitPrice: laborRatePerHour,
  });

  if (a.network === 'new-run') {
    const feet = Number(a.cableDistance ?? 0);
    if (feet > 0) {
      const cable = find(catalog, 'cable-cat6');
      if (cable) {
        items.push({ id: newId(), description: `${cable.label} (${feet} ft)`, kind: 'cable', qty: feet, unitPrice: cable.unitPrice });
      }
      const cableLaborHours = feet * LABOR.cableRunHoursPerFoot;
      items.push({
        id: newId(),
        description: 'Run & terminate network cable',
        kind: 'labor',
        qty: Math.round(cableLaborHours * 100) / 100,
        unitPrice: laborRatePerHour,
      });
    }
  }

  if (a.power === false) {
    items.push({
      id: newId(),
      description: 'New power outlet run (electrician estimate)',
      kind: 'labor',
      qty: LABOR.electricalRunHours,
      unitPrice: laborRatePerHour,
    });
  }

  if (a.zones === 'multi') {
    items.push({
      id: newId(),
      description: 'Multi-zone layout configuration',
      kind: 'labor',
      qty: LABOR.multiZoneConfigHours,
      unitPrice: laborRatePerHour,
    });
  }

  return items;
}
