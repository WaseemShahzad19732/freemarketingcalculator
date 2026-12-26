import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tools, compute, readSettings, textOn } from '../public/embed/calculator.js';
import { embedCode } from '../src/scripts/embed-code.js';
import { onRequest } from '../functions/_middleware.js';

test('every widget calculates its formula from the sample values', () => {
  const expected = { roi: '300%', roas: '4x', cac: '$200.00', cpl: '$30.00', cpm: '$5.00', cpc: '$2.00', ctr: '2.5%', conversion: '3%' };
  assert.deepEqual(Object.keys(tools), Object.keys(expected));
  for (const [id, text] of Object.entries(expected)) assert.equal(compute(id, tools[id].va, tools[id].vb).text, text);
  assert.equal(compute('roi', 5000, 2500).text, '-50%');
});

test('empty, negative and zero-denominator inputs give an error', () => {
  for (const args of [['roi', '', 5], ['roi', 0, 5], ['cac', 5, 0], ['ctr', -1, 5], ['cpm', 5, 'x']]) {
    assert.ok(compute(...args).error);
    assert.equal(compute(...args).text, undefined);
  }
  assert.equal(compute('roas', 0, 5).error, 'Ad spend must be more than zero.');
});

test('embed settings accept only known tools and hex colors', () => {
  assert.deepEqual(readSettings('?tool=cpm&color=FF8800'), { id: 'cpm', color: '#ff8800' });
  assert.deepEqual(readSettings('?tool=__proto__&color=red;x'), { id: 'roi', color: '#0f1f38' });
  assert.deepEqual(readSettings(''), { id: 'roi', color: '#0f1f38' });
  assert.equal(textOn('#ffd400'), '#000000');
  assert.equal(textOn('#0f1f38'), '#ffffff');
});

test('the builder page offers exactly the widgets that exist', () => {
  const page = readFileSync(new URL('../src/pages/embed-marketing-calculators.astro', import.meta.url), 'utf8');
  const listed = [...page.matchAll(/\{ id: '(\w+)', name: '([^']+)', href: '([^']+)'/g)].map((m) => m.slice(1));
  assert.deepEqual(listed, Object.entries(tools).map(([id, t]) => [id, t.name, t.page]));
  assert.match(embedCode('cpm', 'CPM Calculator', '#ff8800'), /src="https:\/\/freemarketingcalculator\.com\/embed\/\?tool=cpm&amp;color=ff8800" title="CPM Calculator"/);
});

test('other sites can frame /embed/ and nothing else', async () => {
  const headers = async (path) => (await onRequest({ request: new Request(`https://freemarketingcalculator.com${path}`), next: async () => new Response('ok') })).headers;
  const embed = await headers('/embed/?tool=roi');
  assert.equal(embed.get('X-Frame-Options'), null);
  assert.equal(embed.get('X-Robots-Tag'), 'noindex');
  assert.match(embed.get('Content-Security-Policy'), /script-src https:\/\/freemarketingcalculator\.com\/embed\/calculator\.js;/);
  for (const path of ['/', '/roas-calculator/', '/embed-marketing-calculators/']) {
    const page = await headers(path);
    assert.equal(page.get('X-Frame-Options'), 'SAMEORIGIN');
    assert.equal(page.get('X-Robots-Tag'), null);
    assert.equal(page.get('Content-Security-Policy'), null);
  }
});
