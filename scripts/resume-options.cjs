// Approved experience is shared with the standard PDF. Tailor only emphasis and ordering.
const tracks = [
  ['Strategy & operations', 'I help teams run campaigns, check results and coordinate work across marketing, product and engineering.', null],
  ['Strategy & operations', 'I define project ownership and use reporting to spot stalled work before it delays a launch.', 'Process improvement, project management, reporting, HubSpot, Salesforce, Jira, Asana, Power BI, Looker and SQL.'],
  ['Growth analytics & experimentation', 'I reconcile reporting differences and help product teams decide where to experiment.', 'SQL, Python, Databricks, GA4, Looker, Tableau, Power BI, A/B testing, data validation, campaign reporting and SEO.'],
  ['Digital marketing & web strategy', 'I connect paid media, SEO and landing pages with lead tracking and follow-up.', 'Paid media, campaign strategy, organic search, WordPress, GA4, A/B testing, HubSpot, Salesforce, Looker and Tableau.'],
  ['Product & experimentation', 'I use funnel data to prioritize experiments and work with engineers to validate releases.', 'Product analytics, experiment prioritization, release validation, Jira, A/B testing, SQL, Python, Databricks, GA4, Looker and Tableau.'],
  ['AI workflows & automation', 'I build AI workflows that help teams check reports and automate recurring tasks.', 'Claude, Python, workflow automation, reporting, data validation, training, SQL, Databricks, GA4, HubSpot and Salesforce.']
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

function tailor(page, r, s) {
  const [focus, lead, tools] = tracks[r];
  const summary = lead + ' ' + (s ? sectors[s] : roleProof[r]);
  const first=[r===5||r===2 ? 1 : r===1&&s!==1 ? 2 : 0, r===4 ? 1 : r===3 ? 2 : 0,0,r===3 ? 2 : r===4 ? 1 : 0,s===5 ? 1 : 0,0];
  return page.evaluate(({ focus, summary, tools, first }) => {
    document.getElementById('focus').textContent = focus;
    document.getElementById('summary').textContent = summary;
    if (tools) document.getElementById('tools').textContent = tools;
    document.title = 'Fabián Vélez Vicente | ' + focus;
    document.querySelectorAll('ul').forEach((list, i) => list.prepend(list.children[first[i]]));
  }, { focus, summary, tools, first });
}

module.exports = { tailor, tracks, sectors };
