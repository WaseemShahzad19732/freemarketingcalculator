import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoResult, textOn } from '../src/scripts/white-label-math.js';

test('each demo calculator returns its formula result', () => {
  assert.equal(demoResult('roi', 5000, 20000).text, '300.0%');
  assert.equal(demoResult('roi', 5000, 2500).text, '-50.0%');
  assert.equal(demoResult('roas', 5000, 20000).text, '4.00x');
  assert.equal(demoResult('cac', 10000, 50).text, '$200.00');
  assert.equal(demoResult('cpl', '3600', '120').text, '$30.00');
});

test('empty, negative and zero-denominator inputs give an error, not a number', () => {
  for (const args of [['roi', '', 5], ['roi', 0, 5], ['roas', -1, 5], ['cac', 100, 0], ['cpl', 100, '']]) {
    const result = demoResult(...args);
    assert.ok(result.error);
    assert.equal(result.text, undefined);
  }
});

test('button text stays readable on light and dark brand colours', () => {
  assert.equal(textOn('#ffffff'), '#000000');
  assert.equal(textOn('#ffd400'), '#000000');
  assert.equal(textOn('#0f1f38'), '#ffffff');
  assert.equal(textOn('#7c3aed'), '#ffffff');
});
