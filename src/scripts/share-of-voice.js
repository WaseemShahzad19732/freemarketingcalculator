import { calculateShareOfVoice } from './share-of-voice-math.js';
import { revealResult } from './reveal-result.js';

const form = document.querySelector('form[data-share-of-voice]');
const input = field => form.querySelector(`[data-field="${field}"]`);
const out = name => form.querySelector(`[data-out="${name}"]`);
const panel = form.querySelector('.result-panel');
const error = form.querySelector('[data-calc-error]');
const units = { spend: 'ad spend', impressions: 'impressions', mentions: 'mentions', traffic: 'organic visits', ai: 'AI answers' };

const percent = value => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}%`;
const points = (value, digits) => `${value > 0 ? '+' : ''}${value.toLocaleString('en-US', { maximumFractionDigits: digits })} points`;
const amount = value => {
  const text = Math.ceil(value - 1e-9).toLocaleString('en-US');
  return input('metric').value === 'spend' ? `$${text}` : `${text} ${units[input('metric').value]}`;
};

function clear() {
  panel.classList.remove('visible');
  error.textContent = '';
  form.querySelectorAll('[aria-invalid]').forEach(element => element.removeAttribute('aria-invalid'));
}
function sync() {
  form.querySelectorAll('[data-mode-fields]').forEach(group => {
    group.hidden = group.dataset.modeFields !== input('mode').value;
  });
  const unit = units[input('metric').value];
  form.querySelectorAll('[data-unit]').forEach(element => {
    element.textContent = input('metric').value === 'spend' ? `${unit}, $` : unit;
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
    values.rivals = [1, 2, 3, 4, 5].map(number => values[`rival${number}`]);
    const result = calculateShareOfVoice(values);
    out('share').textContent = percent(result.share);

    const rows = [{ name: 'Your brand', share: result.share }];
    if (values.mode === 'total') rows.push({ name: 'Everyone else', share: 100 - result.share });
    else rows.push(...result.rivals);
    out('list').replaceChildren(...rows.map(row => {
      const item = document.createElement('li');
      const name = document.createElement('span');
      const share = document.createElement('strong');
      const bar = document.createElement('span');
      name.textContent = row.name;
      share.textContent = percent(row.share);
      bar.className = 'sov-bar';
      bar.style.setProperty('--share', `${row.share}%`);
      item.append(name, share, bar);
      return item;
    }));

    out('excess').textContent = result.excess === null ? ''
      : `Excess share of voice: ${points(result.excess, 1)} (${percent(result.share)} share of voice less ${percent(result.marketShare)} market share).`;
    out('growth').textContent = result.growth === null ? ''
      : `At Nielsen's average, that goes with a market share change of about ${points(result.growth, 2)} in a year.`;
    out('target').textContent = result.target === null ? ''
      : result.extra > 0
        ? `To reach ${percent(result.target)}, you need ${amount(result.needed)}, which is ${amount(result.extra)} more, if competitors stay level.`
        : `You are already at or above your ${percent(result.target)} target.`;
    panel.classList.add('visible');
    revealResult(panel);
  } catch (problem) {
    error.textContent = problem.message;
    const element = input(problem.field);
    element?.setAttribute('aria-invalid', 'true');
    element?.focus();
  }
});
