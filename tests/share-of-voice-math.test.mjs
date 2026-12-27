import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateShareOfVoice } from '../src/scripts/share-of-voice-math.js';

const base = { mode: 'competitors', metric: 'spend', own: '30000', rivals: ['50000', '25000', '15000', '', ''], total: '', marketShare: '', target: '' };

test('page example: share of voice, excess share, growth and target', () => {
  const result = calculateShareOfVoice({ ...base, marketShare: '15', target: '30' });
  assert.equal(result.total, 120000);
  assert.equal(result.share, 25);
  assert.equal(result.excess, 10);
  assert.equal(result.growth, 0.5);
  assert.ok(Math.abs(result.needed - 38571.43) < 0.01);
  assert.ok(Math.abs(result.extra - 8571.43) < 0.01);
  assert.equal(result.rivals.length, 3);
});

test('market total mode matches the competitor mode', () => {
  assert.equal(calculateShareOfVoice({ ...base, mode: 'total', total: '120000' }).share, 25);
});

test('growth figure is only given for ad spend', () => {
  const result = calculateShareOfVoice({ ...base, metric: 'mentions', marketShare: '15' });
  assert.equal(result.excess, 10);
  assert.equal(result.growth, null);
});

test('skipped competitor rows keep their numbers', () => {
  const result = calculateShareOfVoice({ ...base, rivals: ['', '30000', '', '', ''] });
  assert.equal(result.rivals[0].name, 'Competitor 2');
  assert.equal(result.share, 50);
});

test('impossible inputs are errors on the right field', () => {
  const cases = [
    [{ own: '' }, 'own'], [{ own: '-1' }, 'own'], [{ rivals: ['', '', '', '', ''] }, 'rival1'], [{ rivals: ['1', 'x', '', '', ''] }, 'rival2'],
    [{ mode: 'total', total: '10' }, 'total'], [{ own: '0', rivals: ['0', '', '', '', ''] }, 'own'],
    [{ marketShare: '101' }, 'marketShare'], [{ target: '100' }, 'target'], [{ target: '50', rivals: ['0', '', '', '', ''] }, 'target'], [{ mode: 'x' }, 'mode'],
  ];
  for (const [change, field] of cases) assert.throws(() => calculateShareOfVoice({ ...base, ...change }), error => error.field === field, JSON.stringify(change));
});
