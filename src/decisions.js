// Fictional examples only. Each case keeps its own value across language and topic changes.
const examples = [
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

const byId = id => document.getElementById(id);
const picker = byId('decisions');
const slider = byId('amount');
let spanish = false;
let active = examples[0];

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

function update() {
  const n = slider.valueAsNumber;
  active.value = n;
  const other = active.total - n;
  const labels = active.labels[Number(spanish)];
  byId('pass').textContent = n;
  byId('rest').textContent = other;
  slider.setAttribute('aria-valuetext', n + ' ' + labels[1].toLowerCase() + ', ' + other + ' ' + labels[2].toLowerCase());
  byId('answer').textContent = active.result(n, spanish);
  const split = 28 + 68 * n / active.total;
  drawBranch(0, 28, split, 30, n);
  drawBranch(1, split, 96, 94, other);
}

// The band edges encode exact counts. A few inner lines keep the curves legible at small sizes.
function drawBranch(index, start, end, center, count) {
  const group = byId('streams').children[index];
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
export function showExamples(es) {
  spanish = es;
  const lang = Number(es);
  const index = Number(picker.querySelector('input:checked').value);
  active = examples[index];
  byId('sequence').textContent = '0' + (index + 1) + ' / 03';
  byId('question').textContent = active.question[lang];
  byId('situation').textContent = active.setup[lang];
  byId('total').textContent = active.total;
  const employer = byId(active.role).querySelector('h3').textContent;
  byId('related').href = '#' + active.role;
  byId('related').textContent = (es ? 'Mi trabajo en ' : 'My work at ') + employer + ' →';
  ['unit', 'positive', 'negative', 'adjust'].forEach((id, i) => {
    byId(id).textContent = active.labels[lang][i];
  });
  slider.max = active.total;
  slider.value = active.value;
  byId('streams').replaceChildren(makeBranch('#90c5ff'), makeBranch('#ff738d'));
  update();
  picker.hidden = false;
}

drawSignature();
slider.addEventListener('input', update);
picker.querySelector('fieldset').addEventListener('change', () => showExamples(spanish));
