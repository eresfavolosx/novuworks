import { readFileSync, existsSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const { hosting } = JSON.parse(readFileSync('firebase.json', 'utf8'));
const expected = ['bizpay', 'hackea', 'nfc', 'picta', 'portfolio', 'tailormetric'];
assert.deepEqual(hosting.map(entry => entry.target).sort(), expected);
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const report = ['### Hosting entries at ' + revision, ''];
for (const { target, public: folder } of hosting) {
  const html = readFileSync(folder + '/index.html');
  assert.match(html.toString(), /<title[ >]/i);
  if (target !== 'portfolio' && target !== 'tailormetric') {
    assert.deepEqual(readFileSync('dist/subdomains/' + target + '/index.html'), html);
  }
  report.push('- ' + target + ' — ' + createHash('sha256').update(html).digest('hex'));
}
assert.ok(!existsSync('dist/subdomains/tailormetric'));
console.log(report.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report.join('\n') + '\n');
