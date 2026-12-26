// Embeddable calculators. Runs inside /embed/ and has no dependencies, storage or tracking.
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const percent = (n) => `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}%`;

// `zero` names the input that is the denominator, so it can't be zero.
export const tools = {
  roi: { name: 'Marketing ROI Calculator', page: '/marketing-roi-calculator/', a: 'Marketing cost ($)', b: 'Revenue from marketing ($)', result: 'Marketing ROI', va: 5000, vb: 20000, zero: 'a', calc: (a, b) => percent(((b - a) / a) * 100) },
  roas: { name: 'ROAS Calculator', page: '/roas-calculator/', a: 'Ad spend ($)', b: 'Revenue from ads ($)', result: 'Return on ad spend', va: 5000, vb: 20000, zero: 'a', calc: (a, b) => `${(b / a).toLocaleString('en-US', { maximumFractionDigits: 2 })}x` },
  cac: { name: 'CAC Calculator', page: '/cac-calculator/', a: 'Sales and marketing cost ($)', b: 'New customers', result: 'Cost per new customer', va: 10000, vb: 50, zero: 'b', calc: (a, b) => usd.format(a / b) },
  cpl: { name: 'Cost Per Lead Calculator', page: '/cost-per-lead-calculator/', a: 'Campaign cost ($)', b: 'Leads', result: 'Cost per lead', va: 3600, vb: 120, zero: 'b', calc: (a, b) => usd.format(a / b) },
  cpm: { name: 'CPM Calculator', page: '/cpm-calculator/', a: 'Ad cost ($)', b: 'Impressions', result: 'Cost per 1,000 impressions', va: 500, vb: 100000, zero: 'b', calc: (a, b) => usd.format((a / b) * 1000) },
  cpc: { name: 'CPC Calculator', page: '/cpc-calculator/', a: 'Ad cost ($)', b: 'Clicks', result: 'Cost per click', va: 500, vb: 250, zero: 'b', calc: (a, b) => usd.format(a / b) },
  ctr: { name: 'CTR Calculator', page: '/ctr-calculator/', a: 'Clicks', b: 'Impressions', result: 'Click-through rate', va: 250, vb: 10000, zero: 'b', calc: (a, b) => percent((a / b) * 100) },
  conversion: { name: 'Conversion Rate Calculator', page: '/conversion-rate-calculator/', a: 'Conversions', b: 'Visitors', result: 'Conversion rate', va: 60, vb: 2000, zero: 'b', calc: (a, b) => percent((a / b) * 100) },
};

export function compute(id, rawA, rawB) {
  const tool = tools[id];
  if (String(rawA).trim() === '' || String(rawB).trim() === '') return { error: 'Enter both numbers.' };
  const a = Number(rawA);
  const b = Number(rawB);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < 0) return { error: 'Use zero or positive numbers.' };
  if ((tool.zero === 'a' ? a : b) === 0) return { error: `${tool[tool.zero].replace(' ($)', '')} must be more than zero.` };
  return { text: tool.calc(a, b) };
}

// Settings come from the embed code's address. Anything unexpected falls back to a default.
export function readSettings(search) {
  const params = new URLSearchParams(search);
  const id = params.get('tool');
  const color = params.get('color') ?? '';
  return {
    id: Object.hasOwn(tools, id) ? id : 'roi',
    color: /^[0-9a-f]{6}$/i.test(color) ? `#${color.toLowerCase()}` : '#0f1f38',
  };
}

// Black or white text, whichever has the higher contrast on the chosen color.
export function textOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? '#ffffff' : '#000000';
}

if (typeof document !== 'undefined') {
  const { id, color } = readSettings(location.search);
  const tool = tools[id];
  const $ = (x) => document.getElementById(x);
  document.title = tool.name;
  document.documentElement.style.setProperty('--brand', color);
  document.documentElement.style.setProperty('--on-brand', textOn(color));
  $('title').textContent = tool.name;
  $('label-a').textContent = tool.a;
  $('label-b').textContent = tool.b;
  $('result-label').textContent = tool.result;
  $('credit').href = `https://freemarketingcalculator.com${tool.page}`;
  $('a').value = tool.va;
  $('b').value = tool.vb;
  const update = () => {
    const result = compute(id, $('a').value, $('b').value);
    $('value').textContent = result.text ?? '–';
    $('error').textContent = result.error ?? '';
  };
  $('a').addEventListener('input', update);
  $('b').addEventListener('input', update);
  update();
}
