// Builds the copyable iframe code on /embed-marketing-calculators/.
export const embedHeight = 440;

export function embedSrc(id, color) {
  return `/embed/?tool=${id}&color=${color.replace('#', '')}`;
}

export function embedCode(id, name, color) {
  const src = `https://freemarketingcalculator.com${embedSrc(id, color)}`.replace('&', '&amp;');
  return `<iframe src="${src}" title="${name}" width="100%" height="${embedHeight}" style="border:0;max-width:480px" loading="lazy"></iframe>`;
}

if (typeof document !== 'undefined') {
  const root = document.querySelector('[data-embed-builder]');
  if (root) {
    const get = (name) => root.querySelector(`[data-embed="${name}"]`);
    const [tool, color, code, frame, copy, status] = ['tool', 'color', 'code', 'frame', 'copy', 'status'].map(get);
    let shown = '';
    const update = () => {
      const name = tool.selectedOptions[0].textContent;
      const src = embedSrc(tool.value, color.value);
      code.value = embedCode(tool.value, name, color.value);
      status.textContent = '';
      if (src === shown) return;
      shown = src;
      frame.title = `${name} preview`;
      // replace() keeps color changes out of the browser's Back history.
      frame.contentWindow.location.replace(src);
    };
    tool.addEventListener('change', update);
    color.addEventListener('change', update);
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.value);
        status.textContent = 'Code copied.';
      } catch {
        code.focus();
        code.select();
        status.textContent = 'Press Ctrl+C or Cmd+C to copy the selected code.';
      }
    });
    update();
  }
}
