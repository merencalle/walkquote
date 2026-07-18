import { pageHeader } from './layout';

interface SubtypeOption {
  trade: 'signage' | 'security';
  subtype: string;
  label: string;
  icon: string;
}

const OPTIONS: SubtypeOption[] = [
  { trade: 'signage', subtype: 'display', label: 'Digital Display', icon: '\u{1F4FA}' },
  { trade: 'security', subtype: 'camera', label: 'Security Camera', icon: '\u{1F4F9}' },
  { trade: 'security', subtype: 'nvr', label: 'NVR / Recorder', icon: '\u{1F5A5}️' },
  { trade: 'security', subtype: 'access-control', label: 'Access Control', icon: '\u{1F6AA}' },
  { trade: 'security', subtype: 'alarm-sensor', label: 'Alarm Sensor', icon: '\u{1F6A8}' },
];

export function renderAddZone(container: HTMLElement, params: Record<string, string>) {
  const { quoteId } = params;

  container.innerHTML = `
    ${pageHeader('Add a Zone', `#/quote/${quoteId}`)}
    <div class="content">
      <p class="hint">What are you quoting at this spot?</p>
      <div class="choice-grid" id="subtype-grid"></div>
    </div>
  `;

  const grid = container.querySelector('#subtype-grid')!;
  for (const opt of OPTIONS) {
    const btn = document.createElement('a');
    btn.href = `#/quote/${quoteId}/wizard/${opt.trade}/${opt.subtype}`;
    btn.className = 'choice-card';
    btn.innerHTML = `<span class="choice-icon">${opt.icon}</span><span class="choice-label">${opt.label}</span>`;
    grid.appendChild(btn);
  }
}
