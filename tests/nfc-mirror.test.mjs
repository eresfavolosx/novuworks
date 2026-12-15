import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../subdomains/nfc/', import.meta.url);
const read = name => readFileSync(new URL(name, root));

test('the NFC mirror precaches its custom intro and the complete current bundle', () => {
  const html = read('index.html').toString();
  const [metadata, ...lines] = read('sw.js').toString().split('\n');
  const { assets, version } = JSON.parse(metadata.split(' = ')[1].slice(0, -1));
  const bundles = readdirSync(new URL('assets/', root)).sort();
  const fixed = ['manifest.json', 'logo.png', 'icons/favicon.svg', 'icons/icon-192.png',
    'icons/icon-512.png', 'novu-intro.js'];
  assert.deepEqual(assets, [...fixed, ...bundles.map(name => 'assets/' + name)]);
  assert.match(html, /src="novu-intro\.js" data-project="nfc"/);
  const manifest = JSON.parse(read('manifest.json'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  // Match the NFC build's content hash, including the portfolio's public files.
  const hash = createHash('sha256').update(lines.join('\n')).update(JSON.stringify(assets)).update(html);
  for (const name of fixed) hash.update(read(name));
  assert.equal(hash.digest('hex').slice(0, 16), version);
  const refs = text => text.match(/[\w-]+-[\w-]{8}\.(?:js|css)\b/g) || [];
  const reachable = new Set(refs(html));
  for (const name of reachable) {
    assert.ok(bundles.includes(name), 'unresolved asset ' + name);
    for (const dep of refs(read('assets/' + name).toString())) reachable.add(dep);
  }
  assert.deepEqual([...reachable].sort(), bundles);
});
