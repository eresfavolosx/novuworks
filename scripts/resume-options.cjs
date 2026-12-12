// Approved experience is shared with the standard PDF. Tailor only emphasis and ordering.
const tracks = [
  ['Strategy & Operations | Growth Analytics & AI Automation', 'I help teams run campaigns, check results and coordinate work across marketing, product and engineering.'],
  ['Strategy & Operations | Project Delivery & Reporting', 'I define project ownership and use reporting to spot stalled work before it delays a launch.'],
  ['Growth Analytics | Measurement & Experimentation', 'I reconcile reporting differences and help product teams decide where to experiment.'],
  ['Digital Marketing | Paid Media & Web Strategy', 'I connect paid media, SEO and landing pages with lead tracking and follow-up.'],
  ['Product Analytics | Experimentation & Delivery', 'I use funnel data to prioritize experiments and work with engineers to validate releases.'],
  ['AI Workflows | Automation & Reporting', 'I build AI workflows that help teams check reports and automate recurring tasks.']
];
const sectors = [
  'My experience spans paid media, growth analytics, agency operations and AI workflow automation.',
  'At Money Group, I tracked campaign performance across five regulated business lines.',
  'At Red Ventures, I worked on the edX site migration and helped teams test changes to the student journey.',
  'At Novu Works, I advised 80+ businesses on software, infrastructure and marketing strategy.',
  'At Viva Advertising, I coordinated client campaigns across account, creative and web teams.',
  'Through Link Puerto Rico, I worked with local partners to expand broadband access in Loíza.'
];
const roleProof = [
  '', 'At Viva Advertising, I standardized handoffs for a 15-person team across accounts, creative and web.',
  'At Red Ventures, I reconciled GA4 with internal reporting and worked with teams to prioritize tests.',
  'I built landing pages at Money Group and supported SEO during the edX migration at Red Ventures.',
  'At Red Ventures, I worked on the edX Degree Hub redesign and helped validate releases.',
  'At Money Group, I mapped metrics to source fields and trained 15 teammates on workflow setup, reporting and research.'
];

const skills = [
  null,
  ['Operations', 'Workflow design, project intake, stakeholder reporting and team training.', 'Jira, Asana, Basecamp, HubSpot, Salesforce, Looker, Power BI, GA4, SQL, Python and Claude.'],
  ['Measurement', 'Funnel analysis, A/B testing, attribution, data validation and reporting.', 'SQL, Python, Databricks, GA4, Tableau, Looker, Power BI, HubSpot, Salesforce and Claude.'],
  ['Marketing', 'Media buying, SEO, audience targeting, landing pages, lead tracking and A/B testing.', 'GA4, HubSpot, Salesforce, WordPress, Looker, Tableau, Power BI, SQL, Python and Claude.'],
  ['Product', 'Experiment prioritization, funnel analysis, requirements, release testing and user research.', 'Jira, Asana, GA4, SQL, Python, Databricks, Looker, Tableau, Power BI and Claude.'],
  ['Automation', 'Workflow design, source verification, reporting, campaign operations and training.', 'Claude, Python, SQL, Databricks, GA4, Looker, HubSpot, Salesforce and Power BI.']
];

function tailor(page, r, s) {
  const [focus, lead] = tracks[r];
  const summary = lead + ' ' + (s ? sectors[s] : roleProof[r]);
  const priority = [null, 'ops', 'growth', 'ai', 'growth', 'ai'][r] ||
    [null, 'ai', 'growth', 'ai', 'ops', 'ops'][s];
  return page.evaluate(({ focus, summary, skill, priority, r, s }) => {
    const get = id => document.getElementById(id);
    get('focus').textContent = focus;
    get('summary').textContent = summary;
    if (skill) {
      ['skill-area', 'skills-list', 'tools'].forEach((id, i) => get(id).textContent = skill[i]);
    }
    document.title = 'Fabián Vélez Vicente | ' + focus;
    get('highlights').prepend(get(priority));
    const leadWithSecond = id => get(id).prepend(get(id).children[1]);
    if (r === 5 || r === 2) leadWithSecond('money');
    if (r === 4 || s === 2) leadWithSecond('edx');
    if (r === 3 || r === 2) leadWithSecond('viva');
    if (s === 5) leadWithSecond('link');
  }, { focus, summary, skill: skills[r], priority, r, s });
}

module.exports = { tailor, tracks, sectors };
