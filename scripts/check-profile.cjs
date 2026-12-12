// Reviewed against Fabián's LinkedIn on 2026-12-12. Update after a confirmed profile change.
// Only the emphasis, tools, and bullet order should vary across editions.
const history = [
  ['Money Group', 'Media Buyer', 'Mar 2026', 'Oct 2026'],
  ['Red Ventures Puerto Rico', 'Growth Marketing Analyst', 'Feb 2025', 'Jan 2026'],
  ['Red Ventures Puerto Rico', 'SEO Associate', 'Aug 2024', 'Feb 2025'],
  ['Viva Advertising', 'Co-Founder', 'Jun 2018', 'Present'],
  ['Link Puerto Rico', 'Co-Founder', 'Nov 2017', 'Present'],
  ['Novu Works', 'Technical Consultant', 'Aug 2017', 'Dec 2025'],
];
const expected = history.map(([company, role, start, end]) => [company + ' · ' + role, start + ' – ' + end]);
const normalize = text => text.replace(/\s+/g, ' ').trim().replace(/present$/i, 'Present');

function validateHistory(entries) {
  if (entries.length !== expected.length) throw Error('Check the number of roles against LinkedIn');
  for (const [i, [title, dates]] of entries.entries()) {
    if (normalize(title).replace(' | ', ' · ') !== expected[i][0] || normalize(dates) !== expected[i][1]) {
      throw Error('LinkedIn mismatch. Expected ' + expected[i].join(' | '));
    }
  }
}

function validateClaims(text) {
  const clean = normalize(text);
  if (/\b200\s*%|\b100\s*%|inquiry surge|Growth\s*\/\s*SEO Analyst/i.test(clean)) {
    throw Error('Unsubstantiated claim or legacy job title. Review against LinkedIn.');
  }
  for (const required of [
    'Trujillo Alto, PR',
    'Used SQL and Python in Databricks to reconcile GA4 reporting against datasets spanning 40M+ sessions.',
    'B.S. in Computer Engineering in progress, expected 2028',
    'Stanford d.school · University Innovation Fellows program, 2017',
    'Across both roles at Red Ventures, supported 50+ A/B tests and monitored 1,250+ priority pages.',
    'five regulated business lines',
    '20+ landing pages',
    '20+ AI skills and workflows',
    'Trained 15 teammates',
    '15-person team',
    '40% increase in completed work, counting projects delivered and tasks closed',
    '100+ WordPress pages',
    '2,000+ developers and innovators',
    '80+ partner organizations',
    '80+ startups and small and midsize businesses',
  ]) {
    if (!clean.includes(required)) throw Error('Check LinkedIn scope and attribution for ' + required);
  }
}

async function checkResume(page) {
  const entries = await page.locator('h3').evaluateAll(headings => headings.map(h => {
    const copy = h.cloneNode(true);
    const date = copy.querySelector('span');
    date.remove();
    return [copy.textContent, date.textContent];
  }));
  validateHistory(entries);
  const tools = await page.locator('#tools').innerText();
  if (!tools.trim()) throw Error('Missing résumé tools list');
  validateClaims(await page.locator('body').innerText());
}

module.exports = { validateHistory, validateClaims, checkResume };
