// On long forms the result can sit above the screen when the button is pressed.
// Scroll back just far enough to clear the sticky header; do nothing if it is already in view.
export function revealResult(panel) {
  const header = document.querySelector('.site-header');
  const hidden = (header ? header.getBoundingClientRect().height : 0) + 24 - panel.getBoundingClientRect().top;
  if (hidden > 0) window.scrollBy({ top: -hidden, behavior: 'instant' });
}
