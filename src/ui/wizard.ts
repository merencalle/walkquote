import { newId, saveZone, savePhoto, listZonesForQuote, getSettings, listCatalog } from '../db';
import { questionsFor, computeZoneLineItems, zoneTotal, formatCurrency } from '../pricing';
import type { Question, Subtype, Trade, Zone, ZoneAnswers } from '../types';
import { pageHeader, escapeHtml } from './layout';

const SUBTYPE_LABEL: Record<string, string> = {
  display: 'Display',
  camera: 'Camera',
  'access-control': 'Access Control',
  nvr: 'NVR / Recorder',
  'alarm-sensor': 'Alarm Sensor',
};

/** Some questions only make sense given a prior answer - skipped rather than baked into the
 * generic Question schema, so the schema itself stays simple, declarative data. */
function shouldSkip(question: Question, answers: ZoneAnswers): boolean {
  if (question.id === 'cableDistance') {
    if ('network' in answers) return answers.network !== 'new-run';
    if ('cablePath' in answers) return answers.cablePath !== 'poe';
  }
  return false;
}

export async function renderWizard(container: HTMLElement, params: Record<string, string>) {
  const { quoteId, zoneId } = params;
  const trade = params.trade as Trade;
  const subtype = params.subtype as Subtype;

  const allQuestions = questionsFor(trade, subtype);
  const [settings, catalog, existingZones] = await Promise.all([getSettings(), listCatalog(), listZonesForQuote(quoteId)]);

  const existingZone = zoneId ? existingZones.find((z) => z.id === zoneId) : undefined;
  const answers: ZoneAnswers = existingZone ? { ...existingZone.answers } : {};

  let stepIndex = 0;
  const visibleQuestions = () => allQuestions.filter((q) => !shouldSkip(q, answers));

  function draftZone(): Zone {
    return {
      id: existingZone?.id ?? 'draft',
      quoteId,
      trade,
      subtype,
      label: existingZone?.label ?? '',
      answers,
      lineItems: [],
      createdAt: existingZone?.createdAt ?? Date.now(),
    };
  }

  function renderStep() {
    const questions = visibleQuestions();
    if (stepIndex >= questions.length) {
      renderFinish();
      return;
    }
    const q = questions[stepIndex];
    const progress = `${stepIndex + 1} / ${questions.length}`;

    container.innerHTML = `
      ${pageHeader(SUBTYPE_LABEL[subtype] ?? subtype, undefined, `<span class="progress-badge">${progress}</span>`)}
      <div class="content wizard-content">
        <h2 class="wizard-prompt">${escapeHtml(q.prompt)}</h2>
        <div id="question-input"></div>
      </div>
      <div class="wizard-footer">
        <div class="running-total" id="running-total"></div>
        <div class="wizard-nav">
          <button type="button" class="btn btn-secondary" id="back-btn" ${stepIndex === 0 ? 'disabled' : ''}>Back</button>
          <button type="button" class="btn btn-primary" id="next-btn">Next</button>
        </div>
      </div>
    `;

    const inputHost = container.querySelector('#question-input')!;
    renderQuestionInput(inputHost, q, answers, updateRunningTotal);
    updateRunningTotal();

    container.querySelector('#back-btn')!.addEventListener('click', () => {
      stepIndex = Math.max(0, stepIndex - 1);
      renderStep();
    });
    container.querySelector('#next-btn')!.addEventListener('click', () => {
      stepIndex += 1;
      renderStep();
    });
  }

  function updateRunningTotal() {
    const zone = draftZone();
    zone.lineItems = computeZoneLineItems(zone, catalog, settings);
    const el = container.querySelector('#running-total');
    if (el) el.textContent = `Running total for this zone: ${formatCurrency(zoneTotal(zone))}`;
  }

  function renderFinish() {
    const suggestedIndex = existingZones.filter((z) => z.subtype === subtype).length + (existingZone ? 0 : 1);
    const suggestedLabel = existingZone?.label || `${SUBTYPE_LABEL[subtype] ?? subtype} #${suggestedIndex}`;

    container.innerHTML = `
      ${pageHeader('Almost done', undefined)}
      <div class="content wizard-content">
        <label class="field">
          <span>Name this zone</span>
          <input type="text" id="zone-label" value="${escapeHtml(suggestedLabel)}" autocomplete="off" />
        </label>
        <label class="field">
          <span>Photo of this spot (optional)</span>
          <input type="file" id="zone-photo" accept="image/*" capture="environment" />
        </label>
      </div>
      <div class="wizard-footer">
        <div class="running-total" id="running-total"></div>
        <div class="wizard-nav">
          <button type="button" class="btn btn-secondary" id="back-btn">Back</button>
          <button type="button" class="btn btn-primary" id="save-btn">Save Zone</button>
        </div>
      </div>
    `;
    updateRunningTotal();

    container.querySelector('#back-btn')!.addEventListener('click', () => {
      stepIndex = Math.max(0, visibleQuestions().length - 1);
      renderStep();
    });

    container.querySelector('#save-btn')!.addEventListener('click', async () => {
      const label = (container.querySelector('#zone-label') as HTMLInputElement).value.trim() || suggestedLabel;
      const zone = draftZone();
      zone.id = existingZone?.id ?? newId('zone');
      zone.label = label;
      zone.lineItems = computeZoneLineItems(zone, catalog, settings);
      await saveZone(zone);

      const photoInput = container.querySelector('#zone-photo') as HTMLInputElement;
      const file = photoInput.files?.[0];
      if (file) {
        await savePhoto({ id: newId('photo'), zoneId: zone.id, blob: file, createdAt: Date.now() });
      }

      location.hash = `#/quote/${quoteId}`;
    });
  }

  renderStep();
}

function renderQuestionInput(host: Element, q: Question, answers: ZoneAnswers, onChange: () => void) {
  if (q.type === 'choice') {
    const grid = document.createElement('div');
    grid.className = 'choice-grid';
    for (const opt of q.options ?? []) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card' + (answers[q.id] === opt.id ? ' selected' : '');
      btn.innerHTML = `${opt.icon ? `<span class="choice-icon">${opt.icon}</span>` : ''}<span class="choice-label">${escapeHtml(opt.label)}</span>`;
      btn.addEventListener('click', () => {
        answers[q.id] = opt.id;
        grid.querySelectorAll('.choice-card').forEach((c) => c.classList.remove('selected'));
        btn.classList.add('selected');
        onChange();
      });
      grid.appendChild(btn);
    }
    host.appendChild(grid);
  } else if (q.type === 'toggle') {
    const wrap = document.createElement('div');
    wrap.className = 'toggle-row';
    const current = answers[q.id];
    wrap.innerHTML = `
      <button type="button" class="btn ${current === true ? 'btn-primary' : 'btn-secondary'}" data-val="true">Yes</button>
      <button type="button" class="btn ${current === false ? 'btn-primary' : 'btn-secondary'}" data-val="false">No</button>
    `;
    wrap.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[q.id] = btn.getAttribute('data-val') === 'true';
        wrap.querySelectorAll('button').forEach((b) => b.classList.remove('btn-primary'));
        wrap.querySelectorAll('button').forEach((b) => b.classList.add('btn-secondary'));
        btn.classList.remove('btn-secondary');
        btn.classList.add('btn-primary');
        onChange();
      });
    });
    host.appendChild(wrap);
  } else if (q.type === 'number') {
    const wrap = document.createElement('label');
    wrap.className = 'field';
    const unit = q.unit ? ` (${q.unit})` : '';
    wrap.innerHTML = `<span>Value${escapeHtml(unit)}</span>`;
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.placeholder = q.placeholder ?? '';
    input.value = answers[q.id] != null ? String(answers[q.id]) : '';
    input.addEventListener('input', () => {
      answers[q.id] = input.value === '' ? 0 : Number(input.value);
      onChange();
    });
    wrap.appendChild(input);
    host.appendChild(wrap);
  }
}
