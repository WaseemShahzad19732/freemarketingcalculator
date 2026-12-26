// Arithmetic and colour helpers for the white-label demo.
export const demoTools = {
  roi: { name: 'Marketing ROI Calculator', a: 'Marketing cost ($)', b: 'Revenue from marketing ($)', result: 'Marketing ROI', va: 5000, vb: 20000 },
  roas: { name: 'ROAS Calculator', a: 'Ad spend ($)', b: 'Revenue from ads ($)', result: 'Return on ad spend', va: 5000, vb: 20000 },
  cac: { name: 'CAC Calculator', a: 'Sales and marketing cost ($)', b: 'New customers', result: 'Cost per customer', va: 10000, vb: 50 },
  cpl: { name: 'Cost Per Lead Calculator', a: 'Campaign cost ($)', b: 'Leads', result: 'Cost per lead', va: 3600, vb: 120 },
};

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

export function demoResult(kind, rawA, rawB) {
  if (String(rawA).trim() === '' || String(rawB).trim() === '') return { error: 'Enter both numbers.' };
  const a = Number(rawA);
  const b = Number(rawB);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < 0) return { error: 'Use zero or positive numbers.' };
  if (kind === 'roi' || kind === 'roas') {
    if (a === 0) return { error: 'Cost must be more than zero.' };
    return { text: kind === 'roi' ? `${(((b - a) / a) * 100).toFixed(1)}%` : `${(b / a).toFixed(2)}x` };
  }
  if (b === 0) return { error: 'The count must be more than zero.' };
  return { text: money.format(a / b) };
}

// Dark or white text, whichever has the higher WCAG contrast on the brand colour.
export function textOn(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? '#ffffff' : '#000000';
}
