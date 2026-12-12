const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

async function localPage(t, folder) {
  const root = path.resolve(folder);
  const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL || undefined });
  t.after(() => browser.close());
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://demo.test') return route.abort();
    const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
    return route.fulfill({ path: file });
  });
  return page;
}

test('camera denial, recovery, switching and late grants', async t => {
  const page = await localPage(t, 'subdomains/picta');
  await page.addInitScript(() => {
    const calls = window.calls = [];
    window.tracksStopped = 0;
    Object.defineProperty(navigator, 'mediaDevices', { value: {
      async getUserMedia({video}) {
        calls.push(video.facingMode.ideal);
        if (calls.length === 1) throw new DOMException('Denied', 'NotAllowedError');
        const stream = new MediaStream();
        stream.getTracks = () => [{ stop() { window.tracksStopped++; } }];
        if (calls.length === 3) await new Promise(resolve => { window.releaseGrant = resolve; });
        return stream;
      }
    }});
  });
  await page.goto('https://demo.test/index.html');
  await page.waitForSelector('#camera-status-overlay', { state: 'visible' });
  await page.evaluate(() => document.querySelector('#btn-retry-camera').click());
  await page.waitForFunction(() => document.querySelector('video').srcObject !== null);
  await page.evaluate(() => document.querySelector('#btn-camera-flip').click());
  await page.waitForFunction(() => !!window.releaseGrant);
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide'));
    window.releaseGrant();
  });
  await page.waitForFunction(() => window.tracksStopped === 2);
  assert.equal(await page.evaluate(() => document.querySelector('video').srcObject), null);
  const calls = await page.evaluate(() => window.calls);
  assert.notEqual(calls[1], calls[2]);
});

test('BizPay release navigates and opens the demo invoice dialog', async t => {
  const page = await localPage(t, 'subdomains/bizpay');
  await page.goto('https://demo.test/index.html');
  await page.evaluate(() => document.querySelector('[data-new-invoice]').click());
  await page.waitForSelector('#bp-athm-modal.is-open');
  await page.evaluate(() => document.querySelector('a[href="Pages/Payments.html"]').click());
  await page.waitForURL('**/Payments.html');
  assert.ok(await page.title());
});

test('narrow camera fallback works without external styles or icon fonts', async t => {
  const page = await localPage(t, 'subdomains/picta');
  await page.setViewportSize({ width: 320, height: 600 });
  await page.addInitScript(() => Object.defineProperty(navigator, 'mediaDevices', {
    value: { getUserMedia: async () => { throw new DOMException('Denied', 'NotAllowedError'); } }
  }));
  await page.goto('https://demo.test/index.html');
  await page.waitForSelector('#camera-status-overlay', { state: 'visible' });
  assert.equal(await page.locator('.header-right svg').count(), 4);
  assert.ok(await page.locator('.picta-header').evaluate(el => el.scrollWidth <= el.clientWidth));
  await page.locator('#nps-btn-enter').click();
  const voice = page.locator('#btn-tts-toggle');
  await voice.click();
  assert.equal(await voice.getAttribute('aria-pressed'), 'false');
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('.status-actions [data-pick-photo]').press('Enter')
  ]);
  assert.equal(chooser.isMultiple(), false);
  await page.locator('#btn-use-sample-plate').click();
  await page.waitForSelector('#camera-status-overlay', { state: 'hidden' });
});

test('the mobile contact action leaves the portfolio links clear', async t => {
  const page = await localPage(t, 'dist');
  await page.setViewportSize({ width: 375, height: 780 });
  await page.goto('https://demo.test/index.html');
  assert.equal(await page.locator('#floating-whatsapp-badge').isVisible(), false);
  await page.locator('#btn-hero-lets-chat').waitFor({ state: 'visible' });
});

test('the edX figure describes dataset scope in both languages and the initial HTML', async t => {
  const english = 'Used SQL and Python in Databricks to reconcile GA4 reporting against datasets spanning 40M+ sessions.';
  const spanish = 'Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.';
  const html = fs.readFileSync('dist/index.html', 'utf8');
  assert.ok(html.includes(english));
  assert.doesNotMatch(html, /\+200%|data-target="200"/);
  const page = await localPage(t, 'dist');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('https://demo.test/index.html');
  const lead = page.locator('[data-i18n="hero_lead"]');
  for (const [lang, sentence] of [['en', english], ['es', spanish], ['en', english]]) {
    if (await page.locator('html').getAttribute('lang') !== lang) {
      await page.locator('#btn-lang-toggle').click();
    }
    await page.waitForFunction(lang => document.documentElement.lang === lang, lang);
    assert.ok((await lead.textContent()).includes(sentence));
    assert.ok((await page.locator('[data-i18n="rec_check_3"]').textContent()).includes(sentence));
    assert.equal(await page.locator('.luxury-metrics-ribbon .cyan-num').textContent(), 'GA4');
    assert.doesNotMatch(await lead.textContent(), /inquiry surge|\+200%/i);
  }
});

test('recruiters can download all three PDFs directly and switch roles in the overview', async t => {
  const page = await localPage(t, 'dist');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('https://demo.test/index.html');
  const links = page.locator('.hero-resumes a[download]');
  assert.equal(await links.count(), 3);
  const files = ['Product_Marketing_AI', 'Decision_Science_Analytics', 'Web_Strategy_CRO_Lead'];
  for (const [index, role] of files.entries()) {
    const link = links.nth(index);
    const file = 'Fabian_Velez_Resume_' + role + '.pdf';
    const url = new URL(await link.getAttribute('href'), page.url());
    assert.equal(url.pathname, '/assets/resumes/' + file);
    const pdf = fs.readFileSync('dist' + url.pathname);
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    const version = require('node:crypto').createHash('sha256').update(pdf).digest('hex').slice(0, 10);
    assert.equal(url.searchParams.get('v'), version);
  }
  await page.locator('#btn-recruiter-brief').click();
  const modal = page.locator('#recruiter-fasttrack-modal[open]');
  await modal.waitFor();
  for (const [index, lens] of ['master', 'data_governance', 'tech_ops'].entries()) {
    const option = modal.locator('[data-lens="' + lens + '"]');
    await option.click();
    assert.equal(await option.getAttribute('aria-pressed'), 'true');
    assert.equal(await modal.locator('#btn-download-recruiter-pdf').getAttribute('href'), await links.nth(index).getAttribute('href'));
  }
  await page.keyboard.press('Escape');
  await modal.waitFor({ state: 'hidden' });
  await page.locator('#btn-hero-lets-chat').click();
  await page.locator('#executive-chat-modal[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#btn-explore-case-studies').click();
  await page.locator('#view-case-studies.active').waitFor();
});
