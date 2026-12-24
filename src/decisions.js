// Fictional examples only. Each case keeps its own value across language and topic changes.
export const DECISION_EXAMPLES = [
  {
    role: 'money-group', total: 60, value: 48,
    question: ['Can I trust this AI report?', '¿Puedo confiar en este informe de IA?'],
    setup: [
      'The report says $20 per lead based on $1,200 spent and 60 forms. Sales only counts qualified leads. I check the CRM before deciding whether we met our $25 target.',
      'El informe calcula $20 por contacto al dividir $1,200 entre 60 formularios. Ventas solo cuenta contactos calificados. Reviso el CRM para saber si cumplimos la meta de $25 por contacto.'
    ],
    labels: [['Forms', 'Qualified', 'Unqualified', 'Adjust qualified leads'], ['Formularios', 'Calificados', 'Sin calificar', 'Ajusta los contactos calificados']],
    result(n, es) {
      if (!n) return es ? 'Sin contactos calificados no hay costo por contacto que reportar. Revisaría los criterios de ventas.' : 'With no qualified leads, the cost per qualified lead is undefined. I’d review the sales criteria.';
      const cost = '$' + (1200 / n).toFixed(2).replace(/\.00$/, '');
      const verdict = es ? ['Por encima de la meta. Revisaría la segmentación.', 'Justo en la meta.', 'Por debajo de la meta.'] : ['Over target. I’d review targeting.', 'Right on target.', 'Below target.'];
      return (es ? cost + ' por contacto calificado. ' : cost + ' per qualified lead. ') + verdict[1 + Math.sign(n - 48)];
    }
  },
  {
    role: 'red-ventures', total: 70, value: 32,
    question: ['Where would I test first?', '¿Qué probaría primero?'],
    setup: [
      'Of 100 visitors, 70 start signing up. I compare the 30 who never started with the people who left midway, then test one change at the bigger drop.',
      'De 100 visitantes, 70 empiezan el registro. Comparo los 30 que nunca empezaron con quienes lo dejaron a medias. Probaría un cambio en el paso donde perdimos más personas.'
    ],
    labels: [['Started', 'Finished', 'Left midway', 'Adjust completed signups'], ['Empezaron', 'Terminaron', 'Salieron', 'Ajusta los registros completados']],
    result(n, es) {
      if (n === 40) return es ? 'Perdimos 30 en cada paso. Verificaría los eventos antes de elegir la prueba.' : 'Both steps lost 30 people. I’d check event tracking before choosing a test.';
      if (n < 40) return es ? (70-n) + ' salieron del formulario. Probaría una versión más corta.' : (70-n) + ' left midway. I’d test a shorter form first.';
      return es ? 'La mayor pérdida ocurrió al inicio. Probaría una invitación más clara para registrarse.' : 'The biggest loss came before signup. I’d test a clearer invitation to start.';
    }
  },
  {
    role: 'viva-advertising', total: 24, value: 14,
    question: ['What’s holding up delivery?', '¿Qué retrasa la entrega?'],
    setup: [
      'The team can take on 18 of 24 requests this week. Before adding people, I check how many requests have a clear brief, an owner and the files to start.',
      'El equipo puede atender 18 de 24 solicitudes esta semana. Antes de sumar personal, reviso cuántas tienen instrucciones claras, una persona a cargo y los archivos necesarios.'
    ],
    labels: [['Requests', 'Ready', 'Incomplete', 'Adjust requests ready to start'], ['Solicitudes', 'Listas', 'Incompletas', 'Ajusta las solicitudes listas']],
    result(n, es) {
      if (n === 18) return es ? 'Las 18 solicitudes listas cubren la semana. Aclararía las seis pendientes para la próxima.' : '18 ready requests fill the week. I’d clarify the remaining six for next week.';
      const count = Math.abs(18 - n);
      if (n < 18) return es ? 'Hay capacidad para ' + count + ' más. Pediría los datos que faltan antes de reasignar trabajo.' : 'There’s room for ' + count + ' more. I’d get the missing details before moving work around.';
      return es ? 'Hay ' + count + ' de más. Acordaría con el equipo qué entregar primero.' : count + ' over capacity. I’d agree on priorities with the team before promising dates.';
    }
  }
];

export const DECISION_ANNOUNCE_DELAY_MS = 250;

const byId = id => (typeof document === 'undefined' ? null : document.getElementById(id));
const DECISION_CLEANUPS = new WeakMap();
let spanish = false;
let activeIndex = 0;
let active = DECISION_EXAMPLES[0];
let exampleValues = DECISION_EXAMPLES.map(example => example.value);
let announceTimer = 0;
let lastAnnounced = '';

function clearPendingAnnouncement() {
  if (announceTimer) {
    clearTimeout(announceTimer);
    announceTimer = 0;
  }
}

function isStatusInert() {
  const status = byId('decisions-status');
  if (!status) return true;
  if (status.closest?.('[inert]')) return true;
  if (byId('resume-dialog')?.open) return true;
  return Boolean(typeof document !== 'undefined' && document.querySelector?.('dialog[open]'));
}

function resetAnnouncementState() {
  clearPendingAnnouncement();
  lastAnnounced = '';
  const status = byId('decisions-status');
  if (status) status.textContent = '';
}

function commitAnnouncement(message) {
  clearPendingAnnouncement();
  const status = byId('decisions-status');
  if (!status || !message || message === lastAnnounced || isStatusInert()) return;
  lastAnnounced = message;
  status.textContent = message;
}

function scheduleAnnouncement(message, immediate = false) {
  clearPendingAnnouncement();
  if (immediate) {
    commitAnnouncement(message);
    return;
  }
  announceTimer = setTimeout(() => {
    announceTimer = 0;
    commitAnnouncement(message);
  }, DECISION_ANNOUNCE_DELAY_MS);
}

/** Cancels any pending debounced decision announcement without clearing settled state. */
export function cancelDecisionAnnouncement() {
  clearPendingAnnouncement();
}

/** Restores each interactive example slider to its initial value. */
export function resetDecisionValues() {
  clearPendingAnnouncement();
  lastAnnounced = '';
  exampleValues = DECISION_EXAMPLES.map(example => example.value);
}

/** Formats the range slider's accessible live value readout. */
export function formatSliderValueText(passCount, restCount, labels) {
  return `${passCount} ${labels[1].toLowerCase()}, ${restCount} ${labels[2].toLowerCase()}`;
}

/** Computes counts, labels, and outcome copy without mutating example state. */
export function evaluateDecision(index, value, es = false) {
  const example = DECISION_EXAMPLES[index] ?? DECISION_EXAMPLES[0];
  const parsed = Number(value);
  const numeric = Number.isFinite(parsed) ? Math.round(parsed) : example.value;
  const n = Math.max(0, Math.min(example.total, numeric));
  const other = example.total - n;
  const useEs = Boolean(es);
  const labels = example.labels[Number(useEs)];
  return {
    example,
    n,
    other,
    labels,
    valueText: formatSliderValueText(n, other, labels),
    answer: example.result(n, useEs),
  };
}

function path(d, stroke, width) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute('d', d);
  line.setAttribute('stroke', stroke);
  line.setAttribute('stroke-width', width);
  return line;
}

// The same split threads frame the portrait and carry the proportions in each example.
function drawSignature() {
  const svg = byId('signature');
  if (!svg) return;
  svg.setAttribute('viewBox', '-96 0 632 390');
  const lines = [];
  const pulses = [];
  for (let i = 0; i < 42; i++) {
    const x = i / 41;
    const d = `M-90 ${292 - x*174} C40 ${390 - x*380} 98 ${-112 + x*517} 222 188 S388 ${391 - x*490} 552 ${100 + x*218}`;
    const line = path(d, i % 6 === 0 ? '#ff6580' : '#93c7ff', i % 6 === 0 ? 1.9 : .85);
    line.setAttribute('opacity', i % 6 === 0 ? '.95' : '.58');
    lines.push(line);
    // Reuse a few curves so the moving highlights stay on the threads at any size.
    if (i % 12 === 0) {
      const pulse = path(d, '#ffafbc', 3);
      pulse.setAttribute('pathLength', '100');
      pulse.setAttribute('class', 'pulse');
      pulse.style.setProperty('--delay', (i / 12 * 90) + 'ms');
      pulses.push(pulse);
    }
  }
  svg.replaceChildren(...lines, ...pulses);
}

function update(announceMode = 'none') {
  const slider = byId('amount');
  if (!slider) return;
  const raw = slider.valueAsNumber;
  const { n, other, valueText, answer } = evaluateDecision(
    activeIndex,
    Number.isFinite(raw) ? raw : slider.value,
    spanish
  );
  exampleValues[activeIndex] = n;
  const pass = byId('pass');
  const rest = byId('rest');
  const answerEl = byId('answer');
  if (pass) pass.textContent = n;
  if (rest) rest.textContent = other;
  slider.setAttribute('aria-valuetext', valueText);
  if (answerEl) answerEl.textContent = answer;
  const split = 28 + 68 * n / active.total;
  drawBranch(0, 28, split, 30, n);
  drawBranch(1, split, 96, 94, other);
  if (announceMode === 'debounced') {
    scheduleAnnouncement(answer, false);
  } else if (announceMode === 'immediate') {
    scheduleAnnouncement(answer, true);
  } else if (announceMode === 'topic') {
    scheduleAnnouncement(`${active.question[Number(spanish)]} ${answer}`, true);
  }
}

// The band edges encode exact counts. A few inner lines keep the curves legible at small sizes.
function drawBranch(index, start, end, center, count) {
  const group = byId('streams')?.children[index];
  if (!group) return;
  const span = 50 * count / active.total;
  const left = t => start + (end - start) * t;
  const right = t => center + span * (t - .5);
  const curve = t => `M0 ${left(t)} C95 ${left(t)} 132 ${right(t)} 230 ${right(t)}`;
  group.style.display = count ? '' : 'none';
  if (!count) return;
  group.firstChild.setAttribute('d', curve(0) + ` V${right(1)} C132 ${right(1)} 95 ${left(1)} 0 ${left(1)} Z`);
  const divisions = Math.max(1, Math.round(span / 5));
  for (let i = 0; i <= 10; i++) {
    group.children[i + 1].setAttribute('d', i <= divisions ? curve(i / divisions) : '');
  }
}

function makeBranch(color) {
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const band = path('', 'none', 0);
  band.setAttribute('fill', color);
  band.setAttribute('fill-opacity', '.36');
  group.append(band, ...Array.from({ length: 11 }, () => path('', color, 1.1)));
  return group;
}

export function showExamples(es, { announce = false } = {}) {
  const picker = byId('decisions');
  const slider = byId('amount');
  const streams = byId('streams');
  if (!picker || !slider || !streams) return;
  spanish = Boolean(es);
  const lang = Number(spanish);
  const checked = picker.querySelector('input:checked');
  const parsedIndex = Number(checked?.value ?? 0);
  activeIndex = Number.isInteger(parsedIndex) && parsedIndex >= 0 && parsedIndex < DECISION_EXAMPLES.length ? parsedIndex : 0;
  active = DECISION_EXAMPLES[activeIndex];
  const sequence = byId('sequence');
  const question = byId('question');
  const situation = byId('situation');
  const total = byId('total');
  if (sequence) {
    sequence.textContent = String(activeIndex + 1).padStart(2, '0') + ' / ' + String(DECISION_EXAMPLES.length).padStart(2, '0');
  }
  if (question) question.textContent = active.question[lang];
  if (situation) situation.textContent = active.setup[lang];
  if (total) total.textContent = active.total;
  const employer = byId(active.role)?.querySelector('h3')?.textContent ?? '';
  const related = byId('related');
  if (related) {
    related.href = '#' + active.role;
    related.textContent = (spanish ? 'Mi trabajo en ' : 'My work at ') + employer;
  }
  ['unit', 'positive', 'negative', 'adjust'].forEach((id, i) => {
    const el = byId(id);
    if (el) el.textContent = active.labels[lang][i];
  });
  slider.max = active.total;
  slider.value = exampleValues[activeIndex];
  if (streams.children.length !== 2) {
    streams.replaceChildren(makeBranch('#90c5ff'), makeBranch('#ff738d'));
  }
  if (announce) {
    clearPendingAnnouncement();
    lastAnnounced = '';
    update('topic');
  } else {
    resetAnnouncementState();
    update('none');
  }
  picker.hidden = false;
}

/** Idempotently attaches portrait lines and decision-explorer listeners when DOM is available. */
export function initDecisions() {
  if (typeof document === 'undefined') return false;
  const picker = byId('decisions');
  const slider = byId('amount');
  if (!picker || !slider || DECISION_CLEANUPS.has(picker)) return false;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const fallbackRemovers = [];
  const addListener = (target, type, handler) => {
    if (!target) return;
    if (controller) {
      target.addEventListener(type, handler, { signal: controller.signal });
      return;
    }
    target.addEventListener(type, handler);
    fallbackRemovers.push(() => target.removeEventListener(type, handler));
  };

  drawSignature();
  addListener(slider, 'input', () => update('debounced'));
  addListener(slider, 'change', () => update('immediate'));
  addListener(picker.querySelector('fieldset'), 'change', () => showExamples(spanish, { announce: true }));

  DECISION_CLEANUPS.set(picker, () => {
    clearPendingAnnouncement();
    lastAnnounced = '';
    if (controller) {
      controller.abort();
    } else {
      for (const remove of fallbackRemovers) remove();
    }
    fallbackRemovers.length = 0;
    DECISION_CLEANUPS.delete(picker);
  });
  return true;
}

/** Detaches decision-explorer listeners and clears lifecycle state for a picker element. */
export function destroyDecisions(picker = byId('decisions')) {
  if (!picker) return false;
  const cleanup = DECISION_CLEANUPS.get(picker);
  if (!cleanup) return false;
  cleanup();
  return true;
}

if (typeof document !== 'undefined') {
  initDecisions();
}
