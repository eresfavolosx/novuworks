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
