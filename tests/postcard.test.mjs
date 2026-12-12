import test from 'node:test';
import assert from 'node:assert/strict';
import { postcard } from '../src/postcard.js';

test('each role and industry offers a named example and two distinct email drafts in either language', () => {
  for (const es of [false, true]) {
    for (let sector = 0; sector <= 5; sector++) {
      for (let role = 0; role <= 5; role++) {
        const focus = role || sector ? 'Role · Sector' : '';
        const { story, example, schedule } = postcard(role, sector, es, focus);
        assert.match(story, /Viva|Money Group|edX|Novu Works|Link Puerto Rico/);
        assert.notEqual(example, schedule);
        for (const link of [example, schedule]) {
          const url = new URL(link);
          assert.equal(url.protocol, 'mailto:');
          assert.equal(url.pathname, 'fabianvvicente1@gmail.com');
          assert.equal(url.searchParams.get('subject').includes(' · '), Boolean(focus));
          assert.match(url.searchParams.get('body'), es ? /^Hola Fabián,/ : /^Hi Fabián,/);
          assert.doesNotMatch(decodeURIComponent(link), /undefined|null/);
        }
      }
    }
  }
});
