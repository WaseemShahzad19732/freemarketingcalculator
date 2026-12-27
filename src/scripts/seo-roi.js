import { calculateSeoRoi } from './seo-roi-math.js';
import { revealResult } from './reveal-result.js';

const count = value => Math.round(value).toLocaleString('en-US');
const money = value => `${Math.round(value) < 0 ? '-' : ''}$${count(Math.abs(value))}`;
const form = document.querySelector('form[data-seo-roi]');
const input = field => form.querySelector(`[data-field="${field}"]`);
const out = name => form.querySelector(`[data-out="${name}"]`);
const panel = form.querySelector('.result-panel');
const error = form.querySelector('[data-calc-error]');

function clear() {
  panel.classList.remove('visible');
  error.textContent = '';
  form.querySelectorAll('[aria-invalid]').forEach(element => element.removeAttribute('aria-invalid'));
}
function sync() {
  form.querySelectorAll('[data-mode-fields]').forEach(group => {
    group.hidden = group.dataset.modeFields !== input('mode').value;
  });
  clear();
}
form.addEventListener('input', clear);
form.addEventListener('change', sync);
form.addEventListener('reset', () => { setTimeout(sync, 0); });
sync();

form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
    const values = Object.fromEntries([...form.querySelectorAll('[data-field]')].map(element => [element.dataset.field, element.value]));
    const result = calculateSeoRoi(values);
    out('label').textContent = `SEO ROI over ${result.months} months`;
    out('roi').textContent = `${result.roi.toLocaleString('en-US', { maximumFractionDigits: 1 })}%`;
    out('verdict').textContent = result.breakEvenMonth === null
      ? `Does not break even within ${result.months} months`
      : `Breaks even in month ${result.breakEvenMonth}`;
    out('cost').textContent = money(result.totalCost);
    out('profit').textContent = money(result.grossProfit);
    out('net').textContent = money(result.net);
    out('revenue').textContent = money(result.revenue);
    out('customers').textContent = count(result.customers);
    out('visits').textContent = count(result.totalVisits);
    out('needed').textContent = result.visitsToBreakEven === null
      ? 'With a zero conversion rate, revenue or margin, no amount of traffic pays back the cost.'
      : `To break even within ${result.months} months at these rates, SEO needs to add about ${Math.ceil(result.visitsToBreakEven - 1e-9).toLocaleString('en-US')} visits per month once traffic levels off.`;
    panel.classList.add('visible');
    revealResult(panel);
  } catch (problem) {
    error.textContent = problem.message;
    const element = input(problem.field);
    element?.setAttribute('aria-invalid', 'true');
    element?.focus();
  }
});
