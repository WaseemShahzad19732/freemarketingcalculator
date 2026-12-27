import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSeoRoi } from '../src/scripts/seo-roi-math.js';

const base = { mode: 'sales', cost: '3000', setup: '', visits: '2000', ramp: '12', saleRate: '2', leadRate: '', closeRate: '', value: '300', margin: '50', months: '12' };
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not ${expected}`);

test('page example: 12, 24 and 36 months', () => {
  const year = calculateSeoRoi(base);
  near(year.totalCost, 36000); near(year.grossProfit, 39000); near(year.roi, 8.33);
  assert.equal(year.breakEvenMonth, 11);
  const two = calculateSeoRoi({ ...base, months: '24' });
  near(two.grossProfit, 111000); near(two.roi, 54.17);
  const three = calculateSeoRoi({ ...base, months: '36' });
  near(three.grossProfit, 183000); near(three.roi, 69.44);
});

test('lead mode multiplies both rates', () => {
  const leads = calculateSeoRoi({ ...base, mode: 'leads', saleRate: '', leadRate: '10', closeRate: '20' });
  near(leads.roi, calculateSeoRoi(base).roi);
});

test('traffic from the first month and a setup cost', () => {
  const result = calculateSeoRoi({ ...base, ramp: '1', setup: '9000' });
  near(result.grossProfit, 72000); near(result.net, 27000);
  assert.equal(result.breakEvenMonth, 3);
});

test('visits needed to break even gives zero net when entered', () => {
  const needed = calculateSeoRoi(base).visitsToBreakEven;
  near(calculateSeoRoi({ ...base, visits: needed }).net, 0);
});

test('a loss has no break-even month, and zero conversion has no traffic answer', () => {
  const loss = calculateSeoRoi({ ...base, visits: '100' });
  assert.equal(loss.breakEvenMonth, null);
  assert.ok(loss.roi < 0);
  const none = calculateSeoRoi({ ...base, saleRate: '0' });
  assert.equal(none.visitsToBreakEven, null);
  near(none.roi, -100);
});

test('blank, negative, over-limit and zero-cost inputs are errors on the right field', () => {
  for (const [field, value] of [['cost', ''], ['visits', '-1'], ['ramp', '0'], ['ramp', '2.5'], ['saleRate', '101'], ['value', 'abc'], ['margin', '120'], ['months', '18'], ['mode', 'x'], ['cost', '0']]) {
    assert.throws(() => calculateSeoRoi({ ...base, [field]: value }), error => error.field === field, `${field}=${value}`);
  }
});
