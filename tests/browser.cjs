const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

async function localPage(t, folder, origin = null) {
  const root = path.resolve(folder);
  const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL || undefined });
  t.after(() => browser.close());
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (origin && url.origin === origin) return route.continue();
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
  assert.deepEqual(await page.evaluate(() => window.calls), []);
  await page.locator('#nps-btn-enter').click();
  assert.deepEqual(await page.evaluate(() => window.calls), []);
  await page.locator('#btn-retry-camera').click();
  await page.waitForFunction(() => window.calls.length === 1);
  await page.locator('#btn-retry-camera').click();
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
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('https://demo.test/index.html');
  await page.locator('#nps-btn-enter').click();
  const opener = page.locator('[data-new-invoice]').first();
  await opener.click();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const modal = page.locator('#bp-athm-modal.is-open');
  await modal.waitFor();
  assert.ok(await modal.locator('.bp-modal').evaluate(el => el.scrollWidth <= el.clientWidth));
  assert.equal(await modal.evaluate(el => el.contains(document.activeElement)), true);
  await page.keyboard.press('Escape');
  await modal.waitFor({ state: 'hidden' });
  assert.equal(await opener.evaluate(el => el === document.activeElement), true);
  await page.locator('main a[href^="Pages/Payments.html"]').first().click();
  await page.waitForURL(/\/Payments\.html(?:\?|$)/);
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

test('blocked storage keeps the camera fallback usable and reports failed saves', async t => {
  const page = await localPage(t, 'subdomains/picta');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Disabled', 'SecurityError'); }
    });
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: async () => { throw new DOMException('Denied', 'NotAllowedError'); } }
    });
  });
  await page.goto('https://demo.test/index.html?nav=internal');
  await page.locator('#btn-use-sample-plate').click();
  await page.locator('#btn-shutter').press('Enter');
  assert.match(await page.locator('#toast-container').innerText(), /Photo not saved/);
  await page.goto('https://demo.test/Pages/Settings-Tab.html');
  assert.ok(await page.locator('#preference-status').isVisible());
  assert.ok(await page.locator('#switch-tts').isDisabled());
  await page.goto('https://demo.test/Pages/History-Tab.html');
  assert.match(await page.locator('#history-status').innerText(), /could not be read/);
  assert.ok(await page.locator('#btn-clear-all').isDisabled());
  assert.deepEqual(errors, []);
});

test('cannot capture a hidden sample, a missing frame or overwrite unreadable history', async t => {
  const page = await localPage(t, 'subdomains/picta');
  await page.addInitScript(() => {
    localStorage.setItem('picta_snapshots', 'invalid');
    let denied = true;
    Object.defineProperty(navigator, 'mediaDevices', { value: {
      async getUserMedia() {
        if (denied) {
          denied = false;
          throw new DOMException('Denied', 'NotAllowedError');
        }
        return new MediaStream();
      }
    }});
  });
  await page.goto('https://demo.test/index.html?nav=internal');
  const capture = page.locator('#btn-shutter');
  const notices = page.locator('#toast-container');
  await page.waitForSelector('#camera-status-overlay', { state: 'visible' });
  await capture.press('Enter');
  assert.match(await notices.innerText(), /Choose a photo/);
  await page.locator('#btn-retry-camera').click();
  await page.locator('#btn-retry-camera').click();
  await page.waitForSelector('#camera-status-overlay', { state: 'hidden' });
  await capture.press('Enter');
  assert.match(await notices.innerText(), /Waiting for a camera image/);
  await page.locator('#btn-sample-image').click();
  await capture.press('Enter');
  assert.match(await notices.innerText(), /Photo not saved/);
  assert.equal(await page.evaluate(() => localStorage.getItem('picta_snapshots')), 'invalid');
});

test('a late image decode cannot replace a newer photo or a sample plate', async t => {
  const page = await localPage(t, 'subdomains/picta');
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: async () => { throw new DOMException('Denied', 'NotAllowedError'); } }
    });
    // Finish the first decode only after the next choice has already rendered.
    const NativeImage = window.Image;
    window.Image = function () {
      const image = new NativeImage();
      if (!window.finishPhoto) {
        image.addEventListener('load', event => {
          event.stopImmediatePropagation();
          window.finishPhoto = () => image.onload(event);
        }, { once: true });
      }
      return image;
    };
  });
  await page.goto('https://demo.test/index.html');
  await page.locator('#nps-btn-enter').click();
  await page.waitForSelector('#camera-status-overlay', { state: 'visible' });
  const input = page.locator('#file-upload-input');
  const photo = color => ({
    name: color + '.svg', mimeType: 'image/svg+xml',
    buffer: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"><rect width="12" height="12" fill="${color}"/></svg>`)
  });
  await input.setInputFiles(photo('red'));
  await page.waitForFunction(() => !!window.finishPhoto);
  await input.setInputFiles(photo('blue'));
  await page.waitForFunction(() => document.querySelector('#card-hex').textContent === '#0000FF');
  await page.evaluate(() => { window.finishPhoto(); delete window.finishPhoto; });
  assert.equal(await page.locator('#card-hex').innerText(), '#0000FF');
  await input.setInputFiles(photo('red'));
  await page.waitForFunction(() => !!window.finishPhoto);
  await page.locator('#btn-sample-image').click();
  const plate = await page.locator('#fallback-canvas').evaluate(el => el.width);
  await page.evaluate(() => window.finishPhoto());
  assert.equal(await page.locator('#fallback-canvas').evaluate(el => el.width), plate);
});

test('unreadable photos allow retry and clipboard fallback never announces a copy', async t => {
  const page = await localPage(t, 'subdomains/picta');
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: async () => { throw new DOMException('Denied', 'NotAllowedError'); } }
    });
  });
  await page.goto('https://demo.test/index.html');
  await page.locator('#nps-btn-enter').click();
  await page.locator('#btn-use-sample-plate').click();
  const input = page.locator('#file-upload-input');
  const broken = { name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('invalid') };
  await input.setInputFiles(broken);
  const notices = page.locator('#toast-container');
  await notices.getByText(/Could not open/).waitFor();
  assert.equal(await input.inputValue(), '');
  assert.ok(await page.locator('#fallback-canvas').isVisible());
  await page.locator('#card-hex').click();
  assert.doesNotMatch(await notices.innerText(), /Copied/);
  assert.match(await notices.innerText(), /HEX: #[0-9A-F]{6}/);
});

test('deleting one legacy snapshot with duplicate IDs keeps its sibling and keyboard focus', async t => {
  const page = await localPage(t, 'subdomains/picta');
  await page.addInitScript(() => {
    localStorage.setItem('picta_snapshots', JSON.stringify([
      {id: 'fixture', filterLabel: 'first'}, {id: 'fixture', filterLabel: 'second'}
    ]));
  });
  await page.goto('https://demo.test/Pages/History-Tab.html');
  await page.locator('.btn-delete').first().press('Enter');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('picta_snapshots'))), [
    {id: 'fixture', filterLabel: 'second'}
  ]);
  assert.equal(await page.locator('.btn-delete:focus').count(), 1);
  await page.evaluate(() => localStorage.setItem('picta_snapshots', JSON.stringify([{id: 'new'}])));
  await page.locator('.btn-delete').press('Enter');
  assert.match(await page.locator('#history-status').innerText(), /History changed/);
  assert.equal(await page.locator('.snapshot-card').getAttribute('data-id'), 'new');
});

test('the mobile introduction is readable and the contact links stay clear', async t => {
  const page = await localPage(t, 'dist');
  await page.goto('https://demo.test/index.html');
  for (const width of [320, 375, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await page.locator('#floating-whatsapp-badge').count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    for (const action of await page.locator('.actions a').all()) {
      const box = await action.boundingBox();
      assert.ok(box.height >= 44 && box.y + box.height <= 844);
      await action.click({ trial: true });
    }
  }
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
  const lead = page.locator('#experience article').nth(1);
  await lead.locator('summary').click();
  for (const [lang, sentence] of [['en', english], ['es', spanish], ['en', english]]) {
    if (await page.locator('html').getAttribute('lang') !== lang) {
      await page.locator('#btn-lang-toggle').click();
    }
    await page.waitForFunction(lang => document.documentElement.lang === lang, lang);
    assert.ok((await lead.textContent()).includes(sentence));
    assert.ok((await lead.innerText()).includes(sentence));
    assert.equal(await page.locator('#experience h2').innerText(), lang === 'es' ? 'Experiencia' : 'Experience');
    assert.doesNotMatch(await lead.textContent(), /inquiry surge|\+200%/i);
  }
});

test('recruiters can download three matching PDFs without a role selector', async t => {
  const page = await localPage(t, 'dist');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('https://demo.test/index.html');
  const links = page.locator('.resume-links a[download]');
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
  assert.equal(await page.locator('.download').getAttribute('href'), await links.first().getAttribute('href'));
});

test('the portfolio separates work history, education and interactive demos', async t => {
  const page = await localPage(t, 'dist');
  await page.goto('https://demo.test/index.html?lang=es');
  assert.equal(await page.locator('html').getAttribute('lang'), 'es');
  assert.equal(await page.locator('h1').innerText(), 'Fabián Vélez Vicente.');
  assert.equal(await page.locator('#experience article').count(), 5);
  const body = await page.locator('body').textContent();
  assert.doesNotMatch(body, /60\s*FPS|200%|100% reporting|telemetry|Creative Technologist/i);
  for (const text of ['Media Buyer', 'Growth Marketing Analyst', 'SEO Associate', 'Viva Advertising', 'Link Puerto Rico', '2028']) {
    assert.ok(body.includes(text), text);
  }
  assert.ok(await page.locator('.mark img').evaluateAll(images => images.every(img => img.naturalWidth > 0)));
  await page.locator('nav a[href="#work"]').click();
  await page.waitForURL(/#work$/);
  await page.locator('nav a[href="#contact"]').click();
  assert.equal(await page.locator('footer a[href^="mailto:"]').count(), 1);
  assert.equal(await page.locator('footer a[href*="wa.me/"]').count(), 1);
  await page.goto('https://demo.test/studio.html?view=projects');
  await page.locator('#view-projects.active').waitFor({ state: 'visible' });
});

test('role details support keyboard navigation, shared links and the old case study route', async t => {
  const page = await localPage(t, 'dist');
  const url = 'https://demo.test/index.html';
  await page.goto(url + '#red-ventures');
  const roles = page.locator('#experience details');
  const all = page.locator('#toggle-roles');
  const open = page.locator('#experience details[open]');
  assert.equal(await open.count(), 1);
  assert.match(await page.locator('#red-ventures').innerText(), /Degree Hub/);
  await all.press('Enter');
  assert.equal(await open.count(), await roles.count());
  assert.equal(await all.getAttribute('aria-expanded'), 'true');
  await page.locator('#earlier summary').press('Space');
  await page.waitForSelector('#toggle-roles[aria-expanded="false"]');
  await all.click();
  await page.locator('#report-check summary').press('Enter');
  for (const lang of ['en', 'es']) {
    if (lang === 'es') await page.locator('#btn-lang-toggle').click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    assert.match(await page.locator('#report-check').innerText(), /48 = \$25/);
    assert.equal(await page.locator('#earlier h3').count(), 9);
    assert.equal(await open.count(), 6);
  }
  await all.click();
  assert.equal(await open.count(), 0);
  await page.goto(url + '?view=case-studies');
  assert.equal(await open.count(), 6);
  for (const link of await page.locator('.references a:last-child').all()) {
    const id = await link.getAttribute('href');
    await page.goto('about:blank'); // Simulate a recipient opening the shared URL.
    await page.goto(url + '?lang=en' + id);
    assert.ok(await page.locator(id + ' details[open]').count());
    assert.equal(await open.count(), 1);
  }
  await page.goto(url + '?lang=es#report-check');
  assert.match(await page.locator('#report-check').innerText(), /datos ficticios/);
});

test('the portfolio and résumé match the reviewed LinkedIn roles and dates', async t => {
  const { checkResume, validateHistory, validateClaims } = require('../scripts/check-profile.cjs');
  const page = await localPage(t, 'dist');
  await page.goto('https://demo.test/index.html?lang=en');
  assert.match(await page.locator('.meta').first().innerText(), /Trujillo Alto, Puerto Rico/);
  const entries = await page.locator('#experience .role p').evaluateAll(roles => roles.map(role => [
    role.parentElement.querySelector('h3').textContent + ' · ' + role.textContent,
    role.nextElementSibling.textContent,
  ]));
  validateHistory(entries);
  await page.goto('https://demo.test/resume-print.html');
  await checkResume(page);
  assert.deepEqual(await page.locator('h2').allTextContents(), [
    'CAREER HIGHLIGHTS', 'PROFESSIONAL EXPERIENCE', 'SKILLS',
    'EDUCATION & CERTIFICATIONS', 'AWARDS & LEADERSHIP',
  ]);
  assert.equal(await page.locator('#highlights li').count(), 3);
  assert.equal(await page.locator('header a').count(), 5);
  await page.locator('#tools').evaluate(el => { el.textContent = ''; });
  await assert.rejects(checkResume(page), /Missing résumé tools/);
  await page.reload();
  const text = await page.locator('body').innerText();
  assert.throws(() => validateClaims(text + ' +200% inquiry surge'), /Unsubstantiated/);
  assert.throws(() => validateClaims(text.replace('in progress', 'completed')), /LinkedIn/);
  assert.throws(() => validateClaims(text.replace('15 teammates', '150 teammates')), /LinkedIn/);
  for (const [i, part, replacement] of [[0, 1, 'Mar 2026 – Present'], [1, 0, 'Red Ventures · Growth / SEO Analyst'], [3, 0, 'Viva Advertising · Founder']]) {
    const bad = structuredClone(entries);
    bad[i][part] = replacement;
    assert.throws(() => validateHistory(bad), /LinkedIn mismatch/);
  }
  assert.throws(() => validateHistory(entries.filter((_, i) => i !== 2)), /number of roles/);
});

test('decision examples recalculate at boundaries and preserve choices when translated', async t => {
  const page = await localPage(t, 'dist');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('https://demo.test/index.html#decisions');
  const slider = page.locator('#amount');
  const answer = page.locator('#answer');
  const topics = page.locator('input[name="demo"]');
  const result = async pattern => assert.match(await answer.innerText(), pattern);
  await result(/\$25 per qualified lead/);
  assert.equal(await page.locator('#signature').evaluate(svg => svg.getAnimations().length), 0);
  await slider.press('Home');
  await result(/undefined/);
  await slider.press('End');
  await result(/\$20 per qualified lead/);
  await topics.first().press('ArrowRight');
  await result(/38 left midway/);
  for (let i = 0; i < 8; i++) await slider.press('ArrowRight');
  await result(/Both steps lost 30/);
  await slider.press('ArrowRight');
  await result(/before signup/);
  await topics.nth(1).press('ArrowRight');
  await result(/room for 4/);
  await slider.press('End');
  await result(/6 over capacity/);
  await page.locator('#btn-lang-toggle').click();
  await result(/Hay 6 de más/);
  await page.locator('.demo-head label').nth(1).click();
  assert.equal(await slider.inputValue(), '41');
  assert.equal(await page.locator('#rest').innerText(), '29');
  await page.locator('#related').click();
  await page.locator('#red-ventures details[open]').waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test('optional résumé survey selects all 36 files, then reveals the matching contact card', async t => {
  // Chromium downloads bypass Playwright route fixtures. Serve this test on loopback.
  const root = path.resolve('dist');
  const server = require('node:http').createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const file = path.resolve(root, '.' + url.pathname);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      return response.writeHead(404).end();
    }
    const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.pdf': 'application/pdf' };
    response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    response.end(fs.readFileSync(file));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const page = await localPage(t, 'dist', origin);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + '/index.html');
  const dialog = page.locator('#resume-dialog');
  assert.equal(await dialog.isVisible(), false);
  await page.locator('.download').press('Enter');
  await page.locator('#chooser').waitFor();
  const paths = new Set();
  for (let role = 0; role <= 5; role++) {
    for (let sector = 0; sector <= 5; sector++) {
      await page.evaluate(([r,s]) => {
        document.getElementById('roles' + r).click();
        document.getElementById('sectors' + s).click();
      }, [role, sector]);
      const url = new URL(await page.locator('#save-pdf').getAttribute('href'), page.url());
      paths.add(url.pathname);
      assert.ok(fs.readFileSync('dist' + url.pathname).subarray(0, 5).equals(Buffer.from('%PDF-')));
      assert.equal(await page.locator('#preview-pdf').getAttribute('href'), url.href);
    }
  }
  assert.equal(paths.size, 36);
  await page.locator('label[for=roles4]').click();
  await page.locator('label[for=sectors2]').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#save-pdf').click()]);
  assert.ok(fs.readFileSync(await download.path()).equals(fs.readFileSync('dist/assets/resumes/tailored/4-2.pdf')));
  assert.match(await page.locator('#personal').innerText(), /edX Degree Hub.*Jira/);
  assert.match(await page.locator('#prompt').innerText(), /quick call/);
  const example = new URL(await page.locator('#example').getAttribute('href'));
  assert.equal(example.searchParams.get('subject'), 'About your project · Product · Education');
  assert.match(example.searchParams.get('body'), /edX Degree Hub/);
  assert.match(decodeURIComponent(await page.locator('#schedule').getAttribute('href')), /Product · Education/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'thanks');
  await page.keyboard.press('Escape');
  assert.equal(await dialog.isVisible(), false);
  assert.equal(await page.locator('.download').evaluate(a => document.activeElement === a), true);
  await page.locator('#btn-lang-toggle').click();
  await page.locator('#resume [data-chooser]').click();
  assert.match(await page.locator('#chooser-title').innerText(), /puesto/);
  await page.locator('label[for=roles5]').click();
  const [general] = await Promise.all([page.waitForEvent('download'), page.locator('#skip-survey').click()]);
  assert.equal(general.suggestedFilename(), 'Fabian_Velez_Vicente_Resume.pdf');
  assert.match(await page.locator('#prompt').innerText(), /proyecto.*llamada breve/);
  assert.equal(new URL(await page.locator('#example').getAttribute('href')).searchParams.get('subject'), 'Sobre tu proyecto');
  await page.locator('#dismiss').click();
  await page.goto(origin + '/index.html?resume=1');
  await page.locator('#chooser').waitFor();
});

test('header motion is finite, optional and keeps the résumé button in place', async t => {
  const page = await localPage(t, 'dist');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('https://demo.test/index.html');
  const header = page.locator('.intro');
  const before = await page.locator('.download').boundingBox();
  assert.equal(await page.locator('#name').innerText(), 'Fabián Vélez Vicente.');
  assert.equal(await header.locator('.pulse').count(), 4);
  assert.equal(await header.locator('#signature').evaluate(el => getComputedStyle(el).animationName), 'spread');
  assert.ok(await header.evaluate(el => el.getAnimations({ subtree: true })
    .every(a => a.effect.getComputedTiming().endTime < 2500)));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await header.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  assert.deepEqual(await page.locator('.download').boundingBox(), before);
  await page.locator('.download').press('Enter');
  await page.locator('#chooser-title').waitFor();
});

test('projects pair each public demo with its source in both languages', async t => {
  const page = await localPage(t, 'dist');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('https://demo.test/index.html?lang=en#work');
  const projects = [
    ['teslagas', 'teslagas.novu.works', 'revsix'],
    ['jobhelper', 'jobhelper.novu.works', 'JobHelper'],
    ['picta', 'picta.novu.works', 'Picta'],
    ['nfc-platform', 'nfc.novu.works', 'NFC'],
    ['bizpay', 'bizpay.novu.works', 'BizPay'],
    ['tokenfund', 'tokenfund-b4986.web.app', 'TokenFund']
  ];
  for (const lang of ['en', 'es']) {
    if (lang === 'es') await page.locator('#btn-lang-toggle').click();
    for (const [id, domain, repo] of projects) {
      const links = page.locator('#work #' + id + ' a');
      assert.deepEqual(await links.evaluateAll(els => els.map(a => a.href)), [
        'https://' + domain + '/', 'https://github.com/eresfavolosx/' + repo
      ]);
    }
    assert.equal(await page.locator('#teslagas .drive').innerText(), lang === 'es' ? 'Probar el simulador' : 'Try the simulator');
    assert.equal(await page.locator('#loiza a[href*="github.com"]').count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.goto('https://demo.test/studio.html?view=projects');
  await page.locator('#view-projects.active').waitFor();
  for (const id of ['teslagas', 'tokenfund']) {
    const [, domain, repo] = projects.find(row => row[0] === id);
    const card = page.locator('#projects-view-mount .standalone-project-card').filter({
      has: page.locator('[data-project-id="' + id + '"]')
    });
    assert.deepEqual(await card.locator('a').evaluateAll(els => els.map(a => a.href)), [
      'https://' + domain + '/', 'https://github.com/eresfavolosx/' + repo
    ]);
    assert.equal(await card.locator('.showcase-landing-btn').count(), 0);
  }
});

test('featured projects support keyboard navigation, wraparound and Spanish labels', async t => {
  const page = await localPage(t, 'dist');
  await page.setViewportSize({ width: 375, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('https://demo.test/index.html?lang=es#work');
  const track = page.locator('.carousel-track');
  const markers = page.locator('.carousel-marker');
  const count = await markers.count();
  assert.ok(count >= 3);
  assert.equal(await page.locator('#project-carousel').getAttribute('aria-roledescription'), 'carrusel');
  assert.equal(await track.locator('[aria-roledescription="diapositiva"]').count(), count);
  await track.focus();
  for (const [key, index] of [['ArrowRight', 1], ['End', count - 1], ['ArrowRight', 0],
    ['ArrowLeft', count - 1], ['Home', 0]]) {
    await page.keyboard.press(key);
    await page.waitForFunction(i => {
      const track = document.querySelector('.carousel-track');
      const marker = document.querySelector('.carousel-marker[aria-current="true"]');
      const r = track.children[i].getBoundingClientRect();
      const box = track.getBoundingClientRect();
      return marker?.dataset.slideIndex === String(i) &&
        Math.abs(r.left + r.width / 2 - box.left - box.width / 2) < 2 &&
        track.style.getPropertyValue('--current') === String(i);
    }, index);
    assert.ok(await track.evaluate(el => document.activeElement === el));
    assert.equal(await page.locator('.carousel-marker[aria-current]').count(), 1);
  }
  assert.equal(await track.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown',
    { key: 'ArrowLeft', ctrlKey: true, cancelable: true }))), true);
});

test('NFC keeps the Novu introduction and login available offline at both hosting paths', async t => {
  const root = path.resolve('dist/subdomains/nfc');
  let offline = false;
  const server = require('node:http').createServer((request, response) => {
    if (offline) return response.destroy();
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const relative = pathname.replace(/^\/subdomains\/nfc(?=\/|$)/, '').replace(/^\//, '');
    const file = path.resolve(root, relative || 'index.html');
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      return response.writeHead(404).end();
    }
    const types = {
      '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
      '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png'
    };
    response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    response.setHeader('Cache-Control', 'no-store');
    response.end(fs.readFileSync(file));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL || undefined });
  t.after(() => browser.close());
  for (const scope of ['/', '/subdomains/nfc/']) {
    offline = false;
    const context = await browser.newContext({ viewport: { width: 360, height: 760 } });
    await context.route('**/*', route =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    await page.goto(origin + scope);
    await page.locator('#nps-btn-enter').click();
    await page.locator('#app .login-page').waitFor();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    const cached = await page.evaluate(async () => {
      const names = await caches.keys();
      const cache = await caches.open(names[0]);
      return { names, urls: (await cache.keys()).map(request => request.url) };
    });
    assert.equal(cached.names.length, 1);
    assert.ok(cached.names[0].startsWith('nfc-tag-manager:' + scope + ':'));
    assert.ok(cached.urls.every(url => url.startsWith(origin + scope)));
    assert.ok(cached.urls.includes(origin + scope + 'novu-intro.js'));
    offline = true;
    await context.setOffline(true);
    const response = await page.goto(origin + scope + 'index.html?offline=1');
    assert.equal(response.fromServiceWorker(), true);
    await page.locator('#nps-btn-enter').click();
    await page.locator('#app .login-page').waitFor();
    assert.equal(await page.locator('.nfc-shell-skeleton').count(), 0);
    await context.close();
  }
});
