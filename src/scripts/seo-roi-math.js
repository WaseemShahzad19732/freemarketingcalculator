// SEO ROI over a chosen period. Extra organic visits rise in equal monthly steps
// until the ramp month, then stay level. ROI uses gross profit, not revenue.
import { InputError, isBlank, readNumber } from './number-input.js';

const PERIODS = [12, 24, 36];

export function calculateSeoRoi(values) {
  const monthlyCost = readNumber(values.cost, 'Monthly SEO cost', 'cost');
  const setup = isBlank(values.setup) ? 0 : readNumber(values.setup, 'One-off setup cost', 'setup');
  const visits = readNumber(values.visits, 'Extra organic visits per month', 'visits');
  const ramp = readNumber(values.ramp, 'Months to reach that traffic', 'ramp', { min: 1, max: 36, integer: true });
  let conversion;
  if (values.mode === 'leads') {
    const leadRate = readNumber(values.leadRate, 'Visitor-to-lead rate (%)', 'leadRate', { max: 100 });
    const closeRate = readNumber(values.closeRate, 'Lead-to-customer rate (%)', 'closeRate', { max: 100 });
    conversion = (leadRate / 100) * (closeRate / 100);
  } else if (values.mode === 'sales') {
    conversion = readNumber(values.saleRate, 'Visitor-to-sale rate (%)', 'saleRate', { max: 100 }) / 100;
  } else {
    throw new InputError('Choose how visitors become customers.', 'mode');
  }
  const saleValue = readNumber(values.value, 'Revenue per customer', 'value');
  const margin = readNumber(values.margin, 'Gross margin (%)', 'margin', { max: 100 }) / 100;
  const months = Number(values.months);
  if (!PERIODS.includes(months)) throw new InputError('Choose a period of 12, 24 or 36 months.', 'months');

  const totalCost = setup + monthlyCost * months;
  if (totalCost === 0) throw new InputError('Monthly SEO cost: enter a cost above zero, because ROI divides by cost.', 'cost');

  const profitPerVisit = conversion * saleValue * margin;
  let fullMonths = 0;
  let profitToDate = 0;
  let breakEvenMonth = null;
  for (let month = 1; month <= months; month += 1) {
    const share = Math.min(month / ramp, 1);
    fullMonths += share;
    profitToDate += visits * share * profitPerVisit;
    // The small tolerance keeps an exact break-even from being missed by rounding.
    if (breakEvenMonth === null && profitToDate - setup - monthlyCost * month >= -1e-6) breakEvenMonth = month;
  }
  const totalVisits = visits * fullMonths;
  const customers = totalVisits * conversion;
  const revenue = customers * saleValue;
  const grossProfit = revenue * margin;
  const net = grossProfit - totalCost;
  return {
    months, ramp, totalCost, totalVisits, customers, revenue, grossProfit, net, breakEvenMonth,
    roi: (net / totalCost) * 100,
    visitsToBreakEven: profitPerVisit > 0 ? totalCost / (profitPerVisit * fullMonths) : null,
  };
}
