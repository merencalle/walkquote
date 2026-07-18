import type { CatalogItem, LineItem, Question, Zone } from '../types';

export const securityQuestions: Record<'camera' | 'access-control' | 'nvr' | 'alarm-sensor', Question[]> = {
  camera: [
    {
      id: 'type',
      prompt: 'Camera type?',
      type: 'choice',
      options: [
        { id: 'dome', label: 'Dome' },
        { id: 'bullet', label: 'Bullet' },
        { id: 'ptz', label: 'PTZ (pan-tilt-zoom)' },
        { id: 'doorbell', label: 'Doorbell' },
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
      id: 'resolution',
      prompt: 'Resolution?',
      type: 'choice',
      options: [
        { id: '1080p', label: '1080p' },
        { id: '4k', label: '4K' },
      ],
    },
    { id: 'nightVision', prompt: 'Enhanced night vision / IR needed?', type: 'toggle' },
    {
      id: 'cablePath',
      prompt: 'How does this camera connect?',
      type: 'choice',
      options: [
        { id: 'poe', label: 'PoE cable run' },
        { id: 'wireless', label: 'Wireless' },
      ],
    },
    { id: 'cableDistance', prompt: 'About how far is the cable run?', type: 'number', unit: 'feet', placeholder: 'e.g. 80' },
    {
      id: 'recording',
      prompt: 'Recording target?',
      type: 'choice',
      options: [
        { id: 'local', label: 'Local NVR channel' },
        { id: 'cloud', label: 'Cloud recording' },
      ],
    },
  ],
  'access-control': [
    {
      id: 'deviceType',
      prompt: 'Device type?',
      type: 'choice',
      options: [
        { id: 'card-reader', label: 'Card reader' },
        { id: 'keypad', label: 'Keypad' },
        { id: 'door-strike', label: 'Door strike / electric lock' },
      ],
    },
    { id: 'doors', prompt: 'How many doors?', type: 'number', placeholder: 'e.g. 1' },
    { id: 'cableDistance', prompt: 'Distance to head-end?', type: 'number', unit: 'feet', placeholder: 'e.g. 40' },
  ],
  nvr: [
    {
      id: 'channels',
      prompt: 'How many channels?',
      type: 'choice',
      options: [
        { id: '4', label: '4-channel' },
        { id: '8', label: '8-channel' },
        { id: '16', label: '16-channel' },
        { id: '32', label: '32-channel' },
      ],
    },
    {
      id: 'retention',
      prompt: 'Storage retention needed?',
      type: 'choice',
      options: [
        { id: '7', label: '7 days' },
        { id: '30', label: '30 days' },
        { id: '90', label: '90 days' },
      ],
    },
    { id: 'poeSwitchNeeded', prompt: 'Does a PoE switch need to be added?', type: 'toggle' },
  ],
  'alarm-sensor': [
    {
      id: 'sensorType',
      prompt: 'Sensor type?',
      type: 'choice',
      options: [
        { id: 'contact', label: 'Door / window contact' },
        { id: 'motion', label: 'Motion sensor' },
        { id: 'glassbreak', label: 'Glass-break sensor' },
        { id: 'panic', label: 'Panic button' },
      ],
    },
    { id: 'quantity', prompt: 'How many?', type: 'number', placeholder: 'e.g. 4' },
  ],
};

export const securityCatalogDefaults: CatalogItem[] = [
  { id: 'camera-dome', trade: 'security', label: 'Dome Camera', unit: 'each', unitPrice: 140 },
  { id: 'camera-bullet', trade: 'security', label: 'Bullet Camera', unit: 'each', unitPrice: 130 },
  { id: 'camera-ptz', trade: 'security', label: 'PTZ Camera', unit: 'each', unitPrice: 480 },
  { id: 'camera-doorbell', trade: 'security', label: 'Doorbell Camera', unit: 'each', unitPrice: 180 },
  { id: 'camera-4k-upgrade', trade: 'security', label: '4K Resolution Upgrade', unit: 'each', unitPrice: 60 },
  { id: 'camera-ir-upgrade', trade: 'security', label: 'Enhanced Night Vision / IR', unit: 'each', unitPrice: 40 },
  { id: 'nvr-4', trade: 'security', label: '4-Channel NVR', unit: 'each', unitPrice: 220 },
  { id: 'nvr-8', trade: 'security', label: '8-Channel NVR', unit: 'each', unitPrice: 340 },
  { id: 'nvr-16', trade: 'security', label: '16-Channel NVR', unit: 'each', unitPrice: 550 },
  { id: 'nvr-32', trade: 'security', label: '32-Channel NVR', unit: 'each', unitPrice: 950 },
  { id: 'nvr-retention-upgrade', trade: 'security', label: 'Extended Storage (per 30 days beyond base)', unit: 'each', unitPrice: 80 },
  { id: 'poe-switch', trade: 'security', label: 'PoE Network Switch', unit: 'each', unitPrice: 160 },
  { id: 'access-card-reader', trade: 'security', label: 'Card Reader', unit: 'each', unitPrice: 220 },
  { id: 'access-keypad', trade: 'security', label: 'Keypad', unit: 'each', unitPrice: 150 },
  { id: 'access-door-strike', trade: 'security', label: 'Electric Door Strike / Lock', unit: 'each', unitPrice: 260 },
  { id: 'sensor-contact', trade: 'security', label: 'Door / Window Contact Sensor', unit: 'each', unitPrice: 35 },
  { id: 'sensor-motion', trade: 'security', label: 'Motion Sensor', unit: 'each', unitPrice: 55 },
  { id: 'sensor-glassbreak', trade: 'security', label: 'Glass-Break Sensor', unit: 'each', unitPrice: 65 },
  { id: 'sensor-panic', trade: 'security', label: 'Panic Button', unit: 'each', unitPrice: 90 },
  // 'cable-cat6' is shared with signage.ts's catalog - both trades pull from the merged catalog.
];

const LABOR = {
  cameraMountHours: 1.0,
  cableRunHoursPerFoot: 0.03,
  nvrSetupHours: 1.5,
  accessDeviceHours: 1.5,
  sensorInstallHours: 0.5,
};

function find(catalog: CatalogItem[], id: string): CatalogItem | undefined {
  return catalog.find((c) => c.id === id);
}

let counter = 0;
function newId() {
  counter += 1;
  return `li-${Date.now()}-${counter}`;
}

function deriveCameraLineItems(zone: Zone, catalog: CatalogItem[], laborRatePerHour: number): LineItem[] {
  const items: LineItem[] = [];
  const a = zone.answers;
  const type = String(a.type ?? 'dome');

  const cam = find(catalog, `camera-${type}`);
  if (cam) items.push({ id: newId(), description: cam.label, kind: 'hardware', qty: 1, unitPrice: cam.unitPrice });

  if (a.resolution === '4k') {
    const up = find(catalog, 'camera-4k-upgrade');
    if (up) items.push({ id: newId(), description: up.label, kind: 'hardware', qty: 1, unitPrice: up.unitPrice });
  }
  if (a.nightVision === true) {
    const ir = find(catalog, 'camera-ir-upgrade');
    if (ir) items.push({ id: newId(), description: ir.label, kind: 'hardware', qty: 1, unitPrice: ir.unitPrice });
  }

  items.push({
    id: newId(),
    description: `Mount & aim camera (${String(a.location ?? 'indoor')})`,
    kind: 'labor',
    qty: LABOR.cameraMountHours,
    unitPrice: laborRatePerHour,
  });

  if (a.cablePath === 'poe') {
    const feet = Number(a.cableDistance ?? 0);
    if (feet > 0) {
      const cable = find(catalog, 'cable-cat6');
      if (cable) items.push({ id: newId(), description: `${cable.label} (${feet} ft)`, kind: 'cable', qty: feet, unitPrice: cable.unitPrice });
      const hrs = feet * LABOR.cableRunHoursPerFoot;
      items.push({ id: newId(), description: 'Run & terminate PoE cable', kind: 'labor', qty: Math.round(hrs * 100) / 100, unitPrice: laborRatePerHour });
    }
  }

  return items;
}

function deriveNvrLineItems(zone: Zone, catalog: CatalogItem[], laborRatePerHour: number): LineItem[] {
  const items: LineItem[] = [];
  const a = zone.answers;
  const channels = String(a.channels ?? '8');

  const nvr = find(catalog, `nvr-${channels}`);
  if (nvr) items.push({ id: newId(), description: nvr.label, kind: 'hardware', qty: 1, unitPrice: nvr.unitPrice });

  const retention = Number(a.retention ?? 7);
  if (retention > 30) {
    const upgrade = find(catalog, 'nvr-retention-upgrade');
    const extraPeriods = Math.ceil((retention - 30) / 30);
    if (upgrade) items.push({ id: newId(), description: upgrade.label, kind: 'hardware', qty: extraPeriods, unitPrice: upgrade.unitPrice });
  }

  if (a.poeSwitchNeeded === true) {
    const sw = find(catalog, 'poe-switch');
    if (sw) items.push({ id: newId(), description: sw.label, kind: 'hardware', qty: 1, unitPrice: sw.unitPrice });
  }

  items.push({ id: newId(), description: 'NVR setup & configuration', kind: 'labor', qty: LABOR.nvrSetupHours, unitPrice: laborRatePerHour });
  return items;
}

function deriveAccessControlLineItems(zone: Zone, catalog: CatalogItem[], laborRatePerHour: number): LineItem[] {
  const items: LineItem[] = [];
  const a = zone.answers;
  const deviceType = String(a.deviceType ?? 'card-reader');
  const doors = Number(a.doors ?? 1);

  const device = find(catalog, `access-${deviceType}`);
  if (device) items.push({ id: newId(), description: device.label, kind: 'hardware', qty: doors, unitPrice: device.unitPrice });

  items.push({ id: newId(), description: 'Install & wire access device(s)', kind: 'labor', qty: LABOR.accessDeviceHours * doors, unitPrice: laborRatePerHour });

  const feet = Number(a.cableDistance ?? 0);
  if (feet > 0) {
    const cable = find(catalog, 'cable-cat6');
    if (cable) items.push({ id: newId(), description: `${cable.label} (${feet} ft)`, kind: 'cable', qty: feet, unitPrice: cable.unitPrice });
  }

  return items;
}

function deriveAlarmSensorLineItems(zone: Zone, catalog: CatalogItem[], laborRatePerHour: number): LineItem[] {
  const items: LineItem[] = [];
  const a = zone.answers;
  const sensorType = String(a.sensorType ?? 'contact');
  const qty = Number(a.quantity ?? 1);

  const key = sensorType === 'glassbreak' ? 'sensor-glassbreak' : sensorType === 'panic' ? 'sensor-panic' : `sensor-${sensorType}`;
  const sensor = find(catalog, key);
  if (sensor) items.push({ id: newId(), description: sensor.label, kind: 'hardware', qty, unitPrice: sensor.unitPrice });

  items.push({ id: newId(), description: 'Install & test sensors', kind: 'labor', qty: LABOR.sensorInstallHours * qty, unitPrice: laborRatePerHour });
  return items;
}

export function deriveSecurityLineItems(zone: Zone, catalog: CatalogItem[], laborRatePerHour: number): LineItem[] {
  switch (zone.subtype) {
    case 'camera':
      return deriveCameraLineItems(zone, catalog, laborRatePerHour);
    case 'nvr':
      return deriveNvrLineItems(zone, catalog, laborRatePerHour);
    case 'access-control':
      return deriveAccessControlLineItems(zone, catalog, laborRatePerHour);
    case 'alarm-sensor':
      return deriveAlarmSensorLineItems(zone, catalog, laborRatePerHour);
    default:
      return [];
  }
}
