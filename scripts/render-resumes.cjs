// Run from the repository root with Playwright and Chromium installed.
const { chromium } = require('playwright');
const { checkResume } = require('./check-profile.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');

const { tailor, tracks, sectors } = require('./resume-options.cjs');
const editions = {
  Product_Marketing_AI: null,
  Decision_Science_Analytics: {
    focus: 'Growth analytics & experimentation',
    summary: 'I investigate reporting discrepancies, build dashboards and help product and marketing teams decide which experiments to run. At Red Ventures, I worked on edX search, measurement and release validation.',
    tools: 'SQL, Python, Databricks, GA4, Tableau, Looker, Power BI, A/B testing, campaign reporting, SEO, data validation, Jira, Asana, Salesforce and HubSpot.',
    first: ['money', 1],
  },
  Web_Strategy_CRO_Lead: {
    focus: 'Digital marketing & web strategy',
    summary: 'I work across paid media, organic search and web delivery. I have built landing pages for regulated businesses, supported experiments for edX and connected campaign reporting to lead follow-up for agency clients.',
    tools: 'Media buying, campaign analysis, SEO, A/B testing, landing pages, WordPress, lead management, HubSpot, Salesforce, GA4, Looker, Tableau, SQL, Python and Claude.',
    first: ['viva', 2],
  },
};

async function run() {
  const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL || undefined });
  try {
    const page = await browser.newPage();
    const rendered = [];
    const jobs = process.argv.includes('--tailored-only') ? [] : Object.entries(editions);
    for (let r = 0; r < tracks.length; r++) {
      for (let s = 0; s < sectors.length; s++) {
        if (r || s) jobs.push(['tailored/' + r + '-' + s, { r, s }]);
      }
    }
    for (const [key, variant] of jobs) {
      await page.goto(pathToFileURL(path.resolve('public/resume-print.html')).href);
      if (variant?.r !== undefined) await tailor(page, variant.r, variant.s);
      else if (variant) await page.evaluate(({ focus, summary, tools, first }) => {
        for (const [id, text] of Object.entries({ focus, summary, tools })) document.getElementById(id).textContent = text;
        const list = document.getElementById(first[0]);
        list.prepend(list.children[first[1]]);
        document.title = 'Fabián Vélez Vicente | ' + focus;
      }, variant);
      await checkResume(page);
      const file = '/assets/resumes/' + (key.startsWith('tailored/') ? key : 'Fabian_Velez_Resume_' + key) + '.pdf';
      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
      if ((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length !== 1) throw Error('Check page count for ' + key);
      rendered.push({ file, pdf });
    }
    // Only replace public files once all variants have passed.
    fs.mkdirSync('public/assets/resumes/tailored', { recursive: true });
    for (const { file, pdf } of rendered) {
      fs.writeFileSync('public' + file, pdf);
      if (file.includes('/tailored/')) continue;
      const hash = createHash('sha256').update(pdf).digest('hex').slice(0, 10);
      for (const source of ['index.html', 'studio.html', 'src/data.js', 'src/visitor-tools.js', 'src/main.js']) {
        const text = fs.readFileSync(source, 'utf8');
        const link = new RegExp(file.replace('.pdf', '\\.pdf') + '(?:\\?v=[a-f0-9]{10})?', 'g');
        const updated = text.replace(link, file + '?v=' + hash);
        if (updated !== text) fs.writeFileSync(source, updated);
      }
    }
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
