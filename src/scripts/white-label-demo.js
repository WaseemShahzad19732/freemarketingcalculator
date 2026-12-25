import { demoTools, demoResult, textOn } from './white-label-math.js';

const root = document.querySelector('[data-wl-demo]');
if (root) {
  const get = (name) => root.querySelector(`[data-wl="${name}"]`);
  const [tool, agency, colour, cta, a, b] = ['tool', 'agency', 'colour', 'cta', 'a', 'b'].map(get);

  const calculate = () => {
    const result = demoResult(tool.value, a.value, b.value);
    get('value').textContent = result.text ?? '–';
    get('error').textContent = result.error ?? '';
  };
  const brand = () => {
    get('out-agency').textContent = agency.value.trim() || 'Your Agency';
    get('out-cta').textContent = cta.value.trim() || 'Book a free call';
    get('preview').style.setProperty('--wl-brand', colour.value);
    get('preview').style.setProperty('--wl-on-brand', textOn(colour.value));
  };
  const loadTool = () => {
    const t = demoTools[tool.value];
    get('out-title').textContent = t.name;
    get('label-a').textContent = t.a;
    get('label-b').textContent = t.b;
    get('result-label').textContent = t.result;
    a.value = t.va;
    b.value = t.vb;
    calculate();
  };

  tool.addEventListener('change', loadTool);
  for (const input of [agency, colour, cta]) input.addEventListener('input', brand);
  for (const input of [a, b]) input.addEventListener('input', calculate);
  // Browsers can restore form values on reload, so draw from the current ones.
  loadTool();
  brand();
}
